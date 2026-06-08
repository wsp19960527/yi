import sys
import logging
import time
from pathlib import Path

# 配置日志输出
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
logger = logging.getLogger("pdf2md")

def get_converter():
    """
    初始化并返回 Docling 转换器
    """
    # 延迟导入 docling 以便在未安装时能给出友好提示
    try:
        from docling.document_converter import DocumentConverter, PdfFormatOption
        from docling.datamodel.base_models import InputFormat
        from docling.datamodel.pipeline_options import PdfPipelineOptions, TableFormerMode
        from docling_core.types.doc import ImageRefMode
    except ImportError:
        logger.error("未找到 docling 库。请确保已安装: pip install docling")
        sys.exit(1)

    logger.info(f"正在初始化 Docling 转换器...")
    
    # 配置转换选项
    pipeline_options = PdfPipelineOptions()
    pipeline_options.do_ocr = True  # 启用 OCR 以支持扫描版 PDF
    pipeline_options.do_table_structure = True  # 启用表格结构识别
    pipeline_options.table_structure_options.mode = TableFormerMode.ACCURATE  # 使用精确模式识别表格
    
    # 图片相关配置
    pipeline_options.generate_page_images = True
    pipeline_options.generate_picture_images = True

    # 初始化转换器
    converter = DocumentConverter(
        format_options={
            InputFormat.PDF: PdfFormatOption(pipeline_options=pipeline_options)
        }
    )
    return converter

def convert_single_pdf(converter, input_file: Path, output_dir: Path):
    """
    转换单个 PDF 文件
    """
    # 确定输出文件路径
    output_dir.mkdir(parents=True, exist_ok=True)
    output_filename = input_file.stem + ".md"
    output_file = output_dir / output_filename
    
    # 图片输出目录
    images_dir = output_dir / "images"
    
    start_time = time.time()
    logger.info(f"开始转换: {input_file.name}")
    logger.info(f"  -> 输出: {output_file}")
    
    try:
        # 延迟导入 ImageRefMode (为了避免全局导入失败，虽然 get_converter 里已经导入了，但这里为了代码清晰)
        from docling_core.types.doc import ImageRefMode

        # 执行转换
        conversion_result = converter.convert(input_file)
        doc = conversion_result.document
        
        # 处理图片保存
        image_map = {} # ref -> relative_path
        saved_images = [] # list of relative_path
        
        if doc.pictures:
            images_dir.mkdir(parents=True, exist_ok=True)
            for i, pic in enumerate(doc.pictures):
                # 生成安全的文件名 (包含 PDF 文件名以防冲突)
                # 过滤掉非字母数字字符，只保留 - _
                safe_stem = "".join([c for c in input_file.stem if c.isalnum() or c in ('-','_')]) or "doc"
                # 限制文件名长度
                if len(safe_stem) > 50:
                    safe_stem = safe_stem[:50]
                    
                img_filename = f"{safe_stem}_img_{i+1}.png"
                img_path = images_dir / img_filename
                
                saved_successfully = False
                
                if pic.image:
                    try:
                        # Case 1: PIL Image object
                        if hasattr(pic.image, "save"):
                            pic.image.save(img_path)
                            saved_successfully = True
                            
                        # Case 2: ImageRef object with data URI
                        elif hasattr(pic.image, "uri") and pic.image.uri:
                            uri_str = str(pic.image.uri)
                            if uri_str.startswith("data:image/"):
                                import base64
                                from io import BytesIO
                                from PIL import Image
                                
                                # uri format: data:image/png;base64,xxxxxx
                                try:
                                    header, encoded = uri_str.split(",", 1)
                                    data = base64.b64decode(encoded)
                                    img = Image.open(BytesIO(data))
                                    img.save(img_path)
                                    saved_successfully = True
                                except Exception as img_err:
                                    logger.warning(f"解析图片数据失败 {i}: {img_err}")
                            else:
                                logger.warning(f"无法处理图片URI格式 {i}: {uri_str[:50]}...")
                                
                        else:
                            logger.warning(f"无法保存图片 {i}: 未知格式 {type(pic.image)}")
                            
                    except Exception as e:
                        logger.warning(f"保存图片出错 {i}: {e}")

                if saved_successfully:
                    # 记录相对路径 (相对于 markdown 文件)
                    rel_path = f"images/{img_filename}"
                    saved_images.append(rel_path)
                    
                    # 获取引用 URI (通常是 #/pictures/0 这种格式)
                    ref = str(pic.self_ref)
                    image_map[ref] = rel_path
        
        # 导出 Markdown，使用 REFERENCED 模式
        md_content = doc.export_to_markdown(image_mode=ImageRefMode.REFERENCED)
        
        # 替换图片引用 (基于 Ref URI)
        for ref, rel_path in image_map.items():
            if ref in md_content:
                md_content = md_content.replace(ref, rel_path)

        # 增强：尝试替换 <!-- image --> 占位符
        # Docling 默认生成的占位符可能是 <!-- image -->
        if "<!-- image -->" in md_content:
            import re
            placeholders = list(re.finditer(r'<!-- image -->', md_content))
            
            # 只有当占位符数量与提取的图片数量一致时，才敢进行自动替换
            if len(placeholders) == len(saved_images):
                logger.info(f"检测到 {len(placeholders)} 个图片占位符，正在按顺序替换...")
                # 从后往前替换，以免影响前面的索引
                for match, rel_path in zip(reversed(placeholders), reversed(saved_images)):
                    start, end = match.span()
                    replacement = f"![Image]({rel_path})"
                    md_content = md_content[:start] + replacement + md_content[end:]
            else:
                logger.warning(f"图片数量({len(saved_images)})与占位符数量({len(placeholders)})不匹配，图片将保留在附录")
        
        # 检查是否有未引用的图片，如果有，追加到文件末尾
        appended_images = []
        for rel_path in saved_images:
            # 检查 rel_path 是否已经在最终的 md_content 中
            if rel_path not in md_content:
                appended_images.append(rel_path)
                
        if appended_images:
            md_content += "\n\n## 附录：未在正文中引用的图片\n\n"
            for img_path in appended_images:
                md_content += f"![Image]({img_path})\n\n"
        
        with open(output_file, "w", encoding="utf-8") as f:
            f.write(md_content)
            
        elapsed = time.time() - start_time
        logger.info(f"  -> 完成! 耗时: {elapsed:.2f}秒. 提取图片: {len(saved_images)} 张")
        
    except Exception as e:
        logger.error(f"转换失败 {input_file}: {str(e)}")
        # 不退出程序，继续处理下一个文件
        # import traceback
        # traceback.print_exc()

def process_path(input_path: str, output_base_dir: str = None):
    input_path = Path(input_path).resolve()
    if not input_path.exists():
        logger.error(f"输入路径不存在: {input_path}")
        sys.exit(1)

    # 初始化转换器（只初始化一次，复用以提高效率）
    converter = get_converter()

    if input_path.is_file():
        if input_path.suffix.lower() != '.pdf':
            logger.error("输入文件必须是 PDF 格式")
            sys.exit(1)
            
        # 如果是单文件，output_base_dir 如果没指定，默认同级；如果指定了，就放在那个目录下
        if output_base_dir:
            out_dir = Path(output_base_dir).resolve()
        else:
            out_dir = input_path.parent
            
        convert_single_pdf(converter, input_path, out_dir)
        
    elif input_path.is_dir():
        # 如果是目录，必须指定输出目录
        if not output_base_dir:
            # 如果没指定输出目录，默认在同级目录下创建一个 _md 后缀的目录
            output_base_dir = str(input_path) + "_md"
            logger.info(f"未指定输出目录，将使用默认目录: {output_base_dir}")
            
        base_out = Path(output_base_dir).resolve()
        
        # 递归查找所有 PDF
        logger.info(f"正在扫描目录: {input_path}")
        pdf_files = list(input_path.rglob("*.pdf"))
        
        if not pdf_files:
            logger.warning(f"在 {input_path} 下未找到 PDF 文件")
            return
            
        logger.info(f"找到 {len(pdf_files)} 个 PDF 文件，准备开始转换...")
        
        success_count = 0
        total_count = len(pdf_files)
        
        for i, pdf_file in enumerate(pdf_files, 1):
            logger.info(f"[{i}/{total_count}] 处理文件...")
            # 计算相对路径
            rel_path = pdf_file.relative_to(input_path)
            # 目标目录 = 基础输出目录 + 相对路径的父目录
            target_dir = base_out / rel_path.parent
            
            convert_single_pdf(converter, pdf_file, target_dir)
            success_count += 1
            
        logger.info(f"全部任务完成。成功处理: {success_count}/{total_count}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("\n使用方法:")
        print("  python index.py <input_path> [output_directory]")
        print("\n说明:")
        print("  input_path: 单个 PDF 文件或包含 PDF 的文件夹路径")
        print("  output_directory: (可选) 输出 Markdown 的目录")
        print("                    如果是文件夹模式，将保持原有的子目录结构")
        sys.exit(1)
        
    input_p = sys.argv[1]
    output_d = sys.argv[2] if len(sys.argv) > 2 else None
    
    process_path(input_p, output_d)
