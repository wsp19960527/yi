import sys
import logging
from pathlib import Path
from docling.document_converter import DocumentConverter, PdfFormatOption
from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import PdfPipelineOptions, TableFormerMode, RapidOcrOptions, EasyOcrOptions
from docling_core.types.doc import ImageRefMode

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("reconvert")

def convert_with_rapidocr():
    # input_path = Path("packages/ziweidoushu/src/book/紫薇/蔡明宏-紫微斗数误（悟）我十八年（高清版）.pdf")
    input_path = Path("packages/pdf2md/temp_test.pdf")
    output_dir = Path("packages/pdf2md/test_output_rapid")
    output_dir.mkdir(parents=True, exist_ok=True)
    
    output_file = output_dir / (input_path.stem + ".md")
    images_dir = output_dir / "images"
    
    logger.info(f"Input: {input_path}")
    logger.info(f"Output: {output_file}")
    
    # 配置 Pipeline
    pipeline_options = PdfPipelineOptions()
    pipeline_options.do_ocr = True
    pipeline_options.do_table_structure = True
    pipeline_options.table_structure_options.mode = TableFormerMode.ACCURATE
    
    # 强制使用 RapidOCR，它对中文支持通常更好
    # 如果 RapidOCR 不可用，可以尝试 EasyOCR 并指定语言
    try:
        # pipeline_options.ocr_options = RapidOcrOptions()
        # logger.info("Using RapidOCR options")
        
        # 尝试 EasyOCR
        pipeline_options.ocr_options = EasyOcrOptions(lang=['ch_sim', 'en'])
        logger.info("Using EasyOCR options")
    except Exception as e:
        logger.warning(f"Failed to set OCR options: {e}")
        # Fallback or check other options
    
    pipeline_options.generate_page_images = True
    pipeline_options.generate_picture_images = True
    
    converter = DocumentConverter(
        format_options={
            InputFormat.PDF: PdfFormatOption(pipeline_options=pipeline_options)
        }
    )
    
    # 转换前 5 页进行测试
    try:
        logger.info("Starting conversion (first 5 pages)...")
        # max_num_pages=5 用于快速验证
        # 注意：如果文件只有几页，这也没问题。如果是全文转换，去掉这个参数。
        # 为了验证效果，先转 5 页看看。
        conversion_result = converter.convert(input_path)
        # conversion_result = converter.convert(input_path, max_num_pages=5)
        doc = conversion_result.document
        
        # 图片处理逻辑 (复用之前的逻辑)
        image_map = {}
        saved_images = []
        
        if doc.pictures:
            images_dir.mkdir(parents=True, exist_ok=True)
            for i, pic in enumerate(doc.pictures):
                safe_stem = "reconvert_test"
                img_filename = f"{safe_stem}_img_{i+1}.png"
                img_path = images_dir / img_filename
                
                saved_successfully = False
                if pic.image:
                    try:
                        if hasattr(pic.image, "save"):
                            pic.image.save(img_path)
                            saved_successfully = True
                        elif hasattr(pic.image, "uri") and pic.image.uri:
                            uri_str = str(pic.image.uri)
                            if uri_str.startswith("data:image/"):
                                import base64
                                from io import BytesIO
                                from PIL import Image
                                header, encoded = uri_str.split(",", 1)
                                data = base64.b64decode(encoded)
                                img = Image.open(BytesIO(data))
                                img.save(img_path)
                                saved_successfully = True
                    except Exception as e:
                        logger.warning(f"Image save error: {e}")
                
                if saved_successfully:
                    rel_path = f"images/{img_filename}"
                    saved_images.append(rel_path)
                    ref = str(pic.self_ref)
                    image_map[ref] = rel_path
        
        md_content = doc.export_to_markdown(image_mode=ImageRefMode.REFERENCED)
        
        for ref, rel_path in image_map.items():
            if ref in md_content:
                md_content = md_content.replace(ref, rel_path)
                
        if "<!-- image -->" in md_content:
            import re
            placeholders = list(re.finditer(r'<!-- image -->', md_content))
            if len(placeholders) == len(saved_images):
                for match, rel_path in zip(reversed(placeholders), reversed(saved_images)):
                    start, end = match.span()
                    md_content = md_content[:start] + f"![Image]({rel_path})" + md_content[end:]
        
        # 保存
        with open(output_file, "w", encoding="utf-8") as f:
            f.write(md_content)
            
        logger.info("Conversion completed.")
        
    except Exception as e:
        logger.error(f"Conversion failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    convert_with_rapidocr()
