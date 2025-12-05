import { Star, StarProperties, StarType } from '../../types/Star';
import { starDatabase } from './database';

/** 星曜性质提取器 */
export class StarPropertiesExtractor {

  /** 根据文件名推断星曜性质 */
  static inferFromFileName(fileName: string): Partial<StarProperties> {
    const properties: Partial<StarProperties> = {};

    // 根据文件名关键词推断性质
    if (fileName.includes('单星性质') || fileName.includes('星情')) {
      properties.function = '主星性质解析';
    }

    if (fileName.includes('吉星')) {
      properties.advantages = ['贵人相助', '吉祥如意', '逢凶化吉'];
    }

    if (fileName.includes('煞星')) {
      properties.disadvantages = ['阻碍困难', '挑战考验', '需要化解'];
    }

    if (fileName.includes('小星')) {
      properties.function = '辅助星性质';
    }

    return properties;
  }

  /** 提取紫微斗数主要星曜的完整性质（包含亮度、四化、组合、流派信息） */
  static extractCompleteStarProperties(): Map<string, Partial<StarProperties>> {
    const propertiesMap = new Map<string, Partial<StarProperties>>();

    // 紫微星 - 详细性质
    propertiesMap.set('紫微', {
      wuxing: '戊土',
      yinyang: '阴',
      huaqi: '尊贵',
      function: '帝王之星，主宰命运',
      representative: '皇帝、领导者',
      corresponding: '权力、地位',
      advantages: ['尊贵威严', '领导能力强', '有权威', '统御力强'],
      disadvantages: ['孤傲自负', '好大喜功', '独断专行', '容易孤立'],
      personality: ['稳重', '威严', '有领导力', '自尊心强'],
      career: ['政治', '管理', '领导岗位', '政府机构'],
      health: ['脾胃问题', '消化系统', '腹部疾病'],
      relationships: ['需要尊重', '权威型关系', '领导下属关系'],
      brightnessDetails: {
        miao: '庙旺时领导力极强，得百官朝拱',
        wang: '得地时稳重可靠，有领导才能',
        li: '利益时仍有威严，但需辅星相助',
        xian: '陷落时孤僻自负，缺乏支持'
      },
      mutagenEffects: {
        lu: '化禄增加权威和地位，得百官拥护',
        quan: '化权增强领导力，但更加独断',
        ke: '化科增加文采和智慧，缓和刚硬',
        ji: '化忌容易孤立，决策失误'
      },
      combinations: [
        { star: '天府', effect: '紫府同宫格，尊贵无比，领导才能卓越' },
        { star: '天相', effect: '紫相朝垣格，稳重可靠，辅佐能力强' },
        { star: '破军', effect: '紫破同行，变革创新，但容易冲突' },
        { star: '七杀', effect: '紫杀同宫，权威肃杀，执行力强' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视百官朝拱，强调辅星配合' },
        { school: '飞星派', description: '关注四化飞星，重视宫位转换' },
        { school: '钦天监', description: '强调星曜亮度，重视庙旺陷落' }
      ]
    });

    // 天机星 - 详细性质
    propertiesMap.set('天机', {
      wuxing: '乙木',
      yinyang: '阴',
      huaqi: '智慧',
      function: '智慧之星，主谋划',
      representative: '谋士、军师',
      corresponding: '智慧、计谋',
      advantages: ['聪明机智', '善于谋划', '反应灵敏', '学习能力强'],
      disadvantages: ['多疑善变', '计谋过多', '不够稳重', '容易焦虑'],
      personality: ['机智', '灵活', '善于思考', '好奇心强'],
      career: ['策划', '咨询', '技术行业', '研究分析'],
      health: ['神经系统', '肝胆问题', '失眠焦虑'],
      relationships: ['需要智力交流', '朋友型关系', '思维碰撞'],
      brightnessDetails: {
        miao: '庙旺时智慧超群，计谋深远',
        wang: '得地时机智灵活，善于应变',
        li: '利益时仍有智谋，但需稳定',
        xian: '陷落时多疑焦虑，计谋失误'
      },
      mutagenEffects: {
        lu: '化禄增加智慧和谋略能力',
        quan: '化权增强决断力和执行力',
        ke: '化科增加文采和学术成就',
        ji: '化忌容易多疑焦虑，计谋失误'
      },
      combinations: [
        { star: '太阴', effect: '机月同梁格，智慧文雅，适合文职' },
        { star: '巨门', effect: '机智善辩，但容易口舌是非' },
        { star: '天梁', effect: '善荫朝纲格，智慧慈悲，化解困难' },
        { star: '文昌文曲', effect: '文武双全，才华出众' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视机月同梁格局，强调智慧组合' },
        { school: '飞星派', description: '关注天机四化，重视变动迁移' },
        { school: '钦天监', description: '强调天机亮度，重视谋略能力' }
      ]
    });

    // 太阳星 - 详细性质
    propertiesMap.set('太阳', {
      wuxing: '丙火',
      yinyang: '阳',
      huaqi: '光明',
      function: '光明之星，主贵气',
      representative: '父亲、贵人',
      corresponding: '光明、温暖',
      advantages: ['光明磊落', '热情大方', '有贵人运', '慷慨助人'],
      disadvantages: ['过于直率', '容易暴露', '缺乏含蓄', '消耗过大'],
      personality: ['热情', '开朗', '正直', '乐观积极'],
      career: ['教育', '公益', '照明行业', '能源行业'],
      health: ['心脏', '眼睛', '高血压', '过度消耗'],
      relationships: ['温暖热情', '父亲般的关系', '贵人相助'],
      brightnessDetails: {
        miao: '庙旺时光芒四射，贵人运极强',
        wang: '得地时热情开朗，乐于助人',
        li: '利益时仍有光明，但需节制',
        xian: '陷落时光芒暗淡，缺乏贵人'
      },
      mutagenEffects: {
        lu: '化禄增加贵人和财富，光明普照',
        quan: '化权增强领导力和影响力',
        ke: '化科增加文采和名声，温和光明',
        ji: '化忌容易消耗过度，贵人远离'
      },
      combinations: [
        { star: '太阴', effect: '日月并明格，阴阳调和，贵气十足' },
        { star: '巨门', effect: '太阳巨门，光明口舌，传播信息' },
        { star: '天梁', effect: '阳梁昌禄格，考试运强，学术成就' },
        { star: '禄存', effect: '太阳禄存，财富光明，贵人相助' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视太阳庙旺，强调光明贵气' },
        { school: '飞星派', description: '关注太阳四化，重视父亲关系' },
        { school: '钦天监', description: '强调太阳亮度，重视光明能量' }
      ]
    });

    // 武曲星 - 详细性质
    propertiesMap.set('武曲', {
      wuxing: '辛金',
      yinyang: '阴',
      huaqi: '财富',
      function: '财帛之星，主财富',
      representative: '武将、商人',
      corresponding: '财富、武力',
      advantages: ['刚毅果断', '善于理财', '有执行力', '财富积累能力强'],
      disadvantages: ['过于刚硬', '缺乏柔情', '容易冲突', '过于现实'],
      personality: ['刚强', '果断', '实际', '务实'],
      career: ['金融', '军事', '体育', '金属行业'],
      health: ['呼吸系统', '金属伤害', '肺部疾病'],
      relationships: ['需要实际行动', '务实型关系', '金钱往来'],
      brightnessDetails: {
        miao: '庙旺时财富丰足，执行力极强',
        wang: '得地时刚毅果断，善于理财',
        li: '利益时仍有财富，但需努力',
        xian: '陷落时财务困难，过于刚硬'
      },
      mutagenEffects: {
        lu: '化禄增加财富和赚钱能力',
        quan: '化权增强决断力和执行力',
        ke: '化科增加理财智慧和稳定',
        ji: '化忌容易财务损失，决策失误'
      },
      combinations: [
        { star: '天府', effect: '武府同行，财富稳定，库府充足' },
        { star: '破军', effect: '武破同行，变革求财，但容易破耗' },
        { star: '七杀', effect: '武杀同行，权威求财，执行力强' },
        { star: '禄存', effect: '武曲禄存，财富丰足，稳定增长' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视武曲庙旺，强调财富积累' },
        { school: '飞星派', description: '关注武曲四化，重视金钱流动' },
        { school: '钦天监', description: '强调武曲亮度，重视执行能力' }
      ]
    });

    // 天同星 - 详细性质
    propertiesMap.set('天同', {
      wuxing: '壬水',
      yinyang: '阳',
      huaqi: '福气',
      function: '福寿之星，主享受',
      representative: '儿童、福星',
      corresponding: '福气、享受',
      advantages: ['温和善良', '有福气', '人缘好', '享受生活', '乐观开朗'],
      disadvantages: ['懒散享受', '缺乏进取', '依赖性强', '过于安逸', '缺乏斗志'],
      personality: ['温和', '善良', '乐观', '随和', '享受型'],
      career: ['娱乐', '餐饮', '服务行业', '休闲产业', '儿童相关'],
      health: ['肾脏', '泌尿系统', '水相关疾病'],
      relationships: ['和谐愉快', '享受型关系', '轻松相处'],
      brightnessDetails: {
        miao: '庙旺时福气满满，人缘极佳',
        wang: '得地时温和善良，享受生活',
        li: '利益时仍有福气，但需努力',
        xian: '陷落时懒散依赖，缺乏进取'
      },
      mutagenEffects: {
        lu: '化禄增加福气和享受，人缘更好',
        quan: '化权增强进取心和责任感',
        ke: '化科增加智慧和文采，温和福气',
        ji: '化忌容易懒散依赖，福气减少'
      },
      combinations: [
        { star: '太阴', effect: '同阴相聚，福气享受，温和善良' },
        { star: '天梁', effect: '同梁拱照，福寿双全，化解困难' },
        { star: '巨门', effect: '同巨相会，口福享受，但容易懒散' },
        { star: '禄存', effect: '天同禄存，福气财富，享受生活' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视天同福气，强调享受人生' },
        { school: '飞星派', description: '关注天同四化，重视福气变化' },
        { school: '钦天监', description: '强调天同亮度，重视享受程度' }
      ]
    });

    // 廉贞星 - 详细性质
    propertiesMap.set('廉贞', {
      wuxing: '丁火',
      yinyang: '阴',
      huaqi: '囚禁',
      function: '次桃花星，主复杂',
      representative: '囚犯、复杂人物',
      corresponding: '复杂关系',
      advantages: ['有原则', '不屈不挠', '有魅力', '坚持正义', '复杂中求生存'],
      disadvantages: ['复杂矛盾', '容易纠结', '感情困扰', '是非纠缠', '难以解脱'],
      personality: ['复杂', '有原则', '有魅力', '坚持', '矛盾'],
      career: ['法律', '监察', '复杂行业', '调查工作', '风险行业'],
      health: ['心脏', '血液循环', '火相关疾病', '情绪问题'],
      relationships: ['复杂多变', '需要处理', '充满挑战'],
      brightnessDetails: {
        miao: '庙旺时坚持原则，复杂中显智慧',
        wang: '得地时有魅力原则，处理复杂关系',
        li: '利益时仍有原则，但需谨慎',
        xian: '陷落时矛盾纠结，难以解脱'
      },
      mutagenEffects: {
        lu: '化禄增加魅力和人缘，化解复杂',
        quan: '化权增强原则性和决断力',
        ke: '化科增加智慧和文采，缓和矛盾',
        ji: '化忌容易矛盾加剧，是非纠缠'
      },
      combinations: [
        { star: '破军', effect: '廉破同行，变革复杂，破旧立新' },
        { star: '七杀', effect: '廉杀同宫，权威复杂，执行力强' },
        { star: '天府', effect: '廉府相会，原则库府，稳定复杂' },
        { star: '天相', effect: '廉贞天相，印星辅助，化解矛盾' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视廉贞原则，强调复杂处理' },
        { school: '飞星派', description: '关注廉贞四化，重视感情变化' },
        { school: '钦天监', description: '强调廉贞亮度，重视原则程度' }
      ]
    });

    // 天府星 - 详细性质
    propertiesMap.set('天府', {
      wuxing: '戊土',
      yinyang: '阳',
      huaqi: '库府',
      function: '库府之星，主积蓄',
      representative: '仓库管理员、财政大臣',
      corresponding: '积蓄、收藏、稳定',
      advantages: ['稳重可靠', '善于积蓄', '有包容力', '管理能力强', '资源丰富'],
      disadvantages: ['保守固执', '缺乏变通', '过于稳重', '吝啬小气', '缺乏创新'],
      personality: ['稳重', '可靠', '保守', '务实', '管理型'],
      career: ['仓储', '金融', '保守行业', '资源管理', '财政工作'],
      health: ['脾胃', '消化系统', '土相关疾病'],
      relationships: ['稳定可靠', '长久型关系', '务实相处'],
      brightnessDetails: {
        miao: '庙旺时库府充足，管理能力极强',
        wang: '得地时稳重可靠，善于积蓄管理',
        li: '利益时仍有积蓄，但需努力',
        xian: '陷落时保守吝啬，资源匮乏'
      },
      mutagenEffects: {
        lu: '化禄增加财富和资源，库府更丰',
        quan: '化权增强管理能力和权威',
        ke: '化科增加智慧和稳定，管理更好',
        ji: '化忌容易资源损失，管理失误'
      },
      combinations: [
        { star: '紫微', effect: '紫府同宫，尊贵库府，领导管理' },
        { star: '武曲', effect: '府库相生，财富稳定，理财能力强' },
        { star: '天相', effect: '府相朝垣，稳定辅助，管理完善' },
        { star: '禄存', effect: '天府禄存，财富丰足，稳定增长' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视天府库府，强调资源管理' },
        { school: '飞星派', description: '关注天府四化，重视财富变化' },
        { school: '钦天监', description: '强调天府亮度，重视管理能力' }
      ]
    });

    // 太阴星 - 详细性质
    propertiesMap.set('太阴', {
      wuxing: '癸水',
      yinyang: '阴',
      huaqi: '富',
      function: '富星，主财富与阴柔',
      representative: '母亲、女性、月亮',
      corresponding: '财富、阴柔、情感',
      advantages: ['温柔细腻', '有财富', '有艺术感', '情感丰富', '直觉敏锐'],
      disadvantages: ['过于阴柔', '缺乏果断', '容易忧郁', '情绪化', '依赖性强'],
      personality: ['温柔', '细腻', '敏感', '艺术', '情感型'],
      career: ['艺术', '财务', '女性行业', '心理咨询', '美容行业'],
      health: ['妇科', '肾脏', '水相关疾病', '情绪问题'],
      relationships: ['温柔细腻', '母亲般的关系', '情感交流'],
      brightnessDetails: {
        miao: '庙旺时财富丰足，温柔细腻至极',
        wang: '得地时情感丰富，艺术感强',
        li: '利益时仍有财富，但需努力',
        xian: '陷落时忧郁情绪化，财富减少'
      },
      mutagenEffects: {
        lu: '化禄增加财富和情感，更加温柔',
        quan: '化权增强决断力和管理能力',
        ke: '化科增加文采和艺术天赋',
        ji: '化忌容易情绪忧郁，财富损失'
      },
      combinations: [
        { star: '太阳', effect: '日月并明，阴阳调和，贵气财富' },
        { star: '天同', effect: '同阴相聚，福气享受，温和善良' },
        { star: '天机', effect: '机月同梁，智慧文雅，适合文职' },
        { star: '禄存', effect: '太阴禄存，财富稳定，情感丰富' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视太阴财富，强调阴柔特质' },
        { school: '飞星派', description: '关注太阴四化，重视情感变化' },
        { school: '钦天监', description: '强调太阴亮度，重视财富程度' }
      ]
    });

    // 贪狼星 - 详细性质
    propertiesMap.set('贪狼', {
      wuxing: '甲木',
      yinyang: '阳',
      huaqi: '欲望',
      function: '欲望之星，主桃花与欲望',
      representative: '狼、欲望强的人、诱惑者',
      corresponding: '欲望、桃花、变化',
      advantages: ['有欲望', '有动力', '有桃花运', '善于交际', '变化能力强'],
      disadvantages: ['贪心不足', '欲望过强', '容易堕落', '缺乏专注', '喜新厌旧'],
      personality: ['热情', '有欲望', '善变', '交际', '诱惑型'],
      career: ['销售', '娱乐', '欲望行业', '公关', '变化行业'],
      health: ['肝胆', '欲望相关', '成瘾问题'],
      relationships: ['充满欲望', '桃花关系', '多变不稳定'],
      brightnessDetails: {
        miao: '庙旺时欲望转化为动力，桃花运强',
        wang: '得地时善于交际，欲望控制得当',
        li: '利益时仍有欲望，但需节制',
        xian: '陷落时贪欲过强，容易堕落'
      },
      mutagenEffects: {
        lu: '化禄增加桃花和欲望，交际能力更强',
        quan: '化权增强决断力和控制力',
        ke: '化科增加智慧和文采，欲望升华',
        ji: '化忌容易欲望失控，桃花劫难'
      },
      combinations: [
        { star: '廉贞', effect: '贪狼廉贞，桃花欲望，复杂感情' },
        { star: '武曲', effect: '贪武同行，欲望求财，变化致富' },
        { star: '火星', effect: '火贪格，爆发财运，但需谨慎' },
        { star: '铃星', effect: '铃贪格，突发机遇，变化求财' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视贪狼欲望，强调桃花变化' },
        { school: '飞星派', description: '关注贪狼四化，重视欲望转化' },
        { school: '钦天监', description: '强调贪狼亮度，重视欲望程度' }
      ]
    });

    // 巨门星 - 详细性质
    propertiesMap.set('巨门', {
      wuxing: '癸水',
      yinyang: '阴',
      huaqi: '暗',
      function: '暗星，主口舌与洞察',
      representative: '门、口舌之人、研究者',
      corresponding: '口舌、是非、洞察',
      advantages: ['口才好', '善于表达', '有洞察力', '研究能力强', '分析深入'],
      disadvantages: ['口舌是非', '容易误会', '沟通问题', '多疑善辩', '容易得罪人'],
      personality: ['善于表达', '有洞察力', '敏感', '多疑', '研究型'],
      career: ['沟通', '教育', '口才行业', '研究分析', '调查工作'],
      health: ['口腔', '喉咙', '消化系统', '情绪紧张'],
      relationships: ['需要沟通', '容易有误会', '智力交流'],
      brightnessDetails: {
        miao: '庙旺时口才出众，洞察力极强',
        wang: '得地时善于表达，分析能力强',
        li: '利益时仍有口才，但需谨慎',
        xian: '陷落时口舌是非，多疑善辩'
      },
      mutagenEffects: {
        lu: '化禄增加口才和表达能力，化解是非',
        quan: '化权增强权威性和说服力',
        ke: '化科增加智慧和文采，表达温和',
        ji: '化忌容易口舌是非，沟通困难'
      },
      combinations: [
        { star: '太阳', effect: '巨日同宫，光明口舌，传播信息' },
        { star: '天机', effect: '机巨同临，智慧口舌，善于谋划' },
        { star: '天同', effect: '同巨相会，口福享受，但容易懒散' },
        { star: '禄存', effect: '巨门禄存，口才生财，表达获利' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视巨门口舌，强调沟通表达' },
        { school: '飞星派', description: '关注巨门四化，重视是非变化' },
        { school: '钦天监', description: '强调巨门亮度，重视洞察能力' }
      ]
    });

    // 天相星 - 详细性质
    propertiesMap.set('天相', {
      wuxing: '壬水',
      yinyang: '阳',
      huaqi: '印',
      function: '印星，主辅助与文书',
      representative: '印章、文书、辅助者',
      corresponding: '文书、辅助、稳定',
      advantages: ['稳重可靠', '善于辅助', '有文书才能', '协调能力强', '公正公平'],
      disadvantages: ['过于保守', '缺乏主见', '依赖性强', '容易受影响', '缺乏创新'],
      personality: ['稳重', '可靠', '辅助型', '公正', '文书型'],
      career: ['文书', '秘书', '辅助岗位', '协调工作', '公正行业'],
      health: ['皮肤', '水分代谢', '协调系统'],
      relationships: ['稳定辅助', '需要配合', '公正相处'],
      brightnessDetails: {
        miao: '庙旺时辅助能力极强，文书出众',
        wang: '得地时稳重可靠，善于协调',
        li: '利益时仍有辅助，但需努力',
        xian: '陷落时缺乏主见，容易受制'
      },
      mutagenEffects: {
        lu: '化禄增加辅助能力和资源',
        quan: '化权增强权威性和决断力',
        ke: '化科增加文采和智慧，辅助更好',
        ji: '化忌容易辅助失误，文书问题'
      },
      combinations: [
        { star: '紫微', effect: '紫相朝垣，尊贵辅助，领导配合' },
        { star: '天府', effect: '府相朝垣，稳定辅助，管理完善' },
        { star: '廉贞', effect: '廉贞天相，印星辅助，化解矛盾' },
        { star: '禄存', effect: '天相禄存，稳定辅助，资源丰富' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视天相辅助，强调稳定配合' },
        { school: '飞星派', description: '关注天相四化，重视文书变化' },
        { school: '钦天监', description: '强调天相亮度，重视辅助能力' }
      ]
    });

    // 天梁星 - 详细性质
    propertiesMap.set('天梁', {
      wuxing: '戊土',
      yinyang: '阳',
      huaqi: '荫',
      function: '荫星，主庇护与化解',
      representative: '大树、庇护者、化解者',
      corresponding: '庇护、化解、长辈',
      advantages: ['有庇护力', '善于化解', '有长辈缘', '稳重可靠', '慈悲善良'],
      disadvantages: ['过于保守', '缺乏变通', '容易依赖', '反应较慢', '缺乏进取'],
      personality: ['稳重', '慈悲', '庇护型', '化解型', '长辈型'],
      career: ['医疗', '宗教', '庇护行业', '化解工作', '长辈相关'],
      health: ['骨骼', '关节', '土相关疾病'],
      relationships: ['庇护照顾', '长辈关系', '需要保护'],
      brightnessDetails: {
        miao: '庙旺时庇护力极极强，化解能力出众',
        wang: '得地时稳重可靠，善于化解困难',
        li: '利益时仍有庇护，但需努力',
        xian: '陷落时缺乏庇护，容易受困'
      },
      mutagenEffects: {
        lu: '化禄增加庇护力和化解能力',
        quan: '化权增强权威性和保护力',
        ke: '化科增加智慧和文采，慈悲智慧',
        ji: '化忌容易庇护失效，化解困难'
      },
      combinations: [
        { star: '天机', effect: '机月同梁，智慧文雅，适合文职' },
        { star: '太阳', effect: '阳梁昌禄，考试运强，学术成就' },
        { star: '天同', effect: '同梁拱照，福寿双全，化解困难' },
        { star: '禄存', effect: '天梁禄存，庇护财富，稳定增长' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视天梁庇护，强调化解能力' },
        { school: '飞星派', description: '关注天梁四化，重视庇护变化' },
        { school: '钦天监', description: '强调天梁亮度，重视化解程度' }
      ]
    });

    // 七杀星 - 详细性质
    propertiesMap.set('七杀', {
      wuxing: '辛金',
      yinyang: '阴',
      huaqi: '权',
      function: '将星，主权威与肃杀',
      representative: '将军、权威者、执行者',
      corresponding: '权威、肃杀、执行',
      advantages: ['权威性强', '执行力强', '有决断力', '不畏艰难', '变革创新'],
      disadvantages: ['过于刚硬', '缺乏柔情', '容易冲突', '肃杀过重', '人际关系紧张'],
      personality: ['权威', '刚强', '执行型', '决断', '变革型'],
      career: ['军事', '警察', '权威行业', '执行工作', '变革行业'],
      health: ['金属伤害', '手术', '肃杀相关'],
      relationships: ['权威关系', '需要服从', '执行命令'],
      brightnessDetails: {
        miao: '庙旺时权威极强，执行力出众',
        wang: '得地时刚强决断，善于执行',
        li: '利益时仍有权威，但需谨慎',
        xian: '陷落时过于刚硬，容易冲突'
      },
      mutagenEffects: {
        lu: '化禄增加权威和执行力',
        quan: '化权增强领导力和决断力',
        ke: '化科增加智慧和文采，缓和刚硬',
        ji: '化忌容易冲突加剧，执行失误'
      },
      combinations: [
        { star: '紫微', effect: '紫杀同宫，权威肃杀，执行力强' },
        { star: '武曲', effect: '武杀同行，权威求财，执行力强' },
        { star: '廉贞', effect: '廉杀同宫，权威复杂，执行力强' },
        { star: '火星', effect: '火杀同行，爆发执行，变革迅速' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视七杀权威，强调执行能力' },
        { school: '飞星派', description: '关注七杀四化，重视权威变化' },
        { school: '钦天监', description: '强调七杀亮度，重视肃杀程度' }
      ]
    });

    // 破军星 - 详细性质
    propertiesMap.set('破军', {
      wuxing: '癸水',
      yinyang: '阴',
      huaqi: '耗',
      function: '耗星，主破旧立新',
      representative: '先锋、破坏者、创新者',
      corresponding: '破坏、创新、变革',
      advantages: ['勇于创新', '破旧立新', '有冲劲', '不畏艰难', '变革能力强'],
      disadvantages: ['破坏性强', '缺乏稳定', '容易破耗', '人际关系差', '过于激进'],
      personality: ['创新', '变革', '冲劲', '破坏型', '先锋型'],
      career: ['创新', '变革', '先锋行业', '破坏性工作', '风险行业'],
      health: ['破坏性伤害', '手术', '变革相关'],
      relationships: ['变革关系', '需要适应', '不稳定'],
      brightnessDetails: {
        miao: '庙旺时创新力极强，破旧立新成功',
        wang: '得地时勇于变革，有冲劲有成果',
        li: '利益时仍有创新，但需谨慎',
        xian: '陷落时破坏过重，容易破耗失败'
      },
      mutagenEffects: {
        lu: '化禄增加创新能力和财富',
        quan: '化权增强权威性和决断力',
        ke: '化科增加智慧和稳定，创新更好',
        ji: '化忌容易破耗加剧，创新失败'
      },
      combinations: [
        { star: '紫微', effect: '紫破同行，变革创新，但容易冲突' },
        { star: '武曲', effect: '武破同行，变革求财，但容易破耗' },
        { star: '廉贞', effect: '廉破同行，变革复杂，破旧立新' },
        { star: '禄存', effect: '破军禄存，变革求财，稳定创新' }
      ],
      schoolDifferences: [
        { school: '三合派', description: '重视破军变革，强调破旧立新' },
        { school: '飞星派', description: '关注破军四化，重视变革变化' },
        { school: '钦天监', description: '强调破军亮度，重视创新程度' }
      ]
    });

    return propertiesMap;
  }

  /** 初始化星曜数据库 */
  static initializeDatabase(): void {
    console.log('📊 正在初始化星曜数据库...');

    // 提取完整的星曜性质数据
    const propertiesMap = this.extractCompleteStarProperties();

    // 导入到全局数据库
    propertiesMap.forEach((partialProperties, starName) => {
      // 确保所有必需的属性都有值
      const properties = this.ensureCompleteProperties(partialProperties);

      // 创建完整的星曜对象
      const star: Star = {
        name: starName,
        type: this.getStarType(starName),
        scope: 'origin', // 默认作用范围为本命盘
        properties: properties
      };

      // 添加到数据库
      starDatabase.addStar(star);
      starDatabase.addProperties(starName, properties);
    });

    console.log(`✅ 成功导入 ${propertiesMap.size} 个星曜到数据库`);
  }

  /** 确保星曜性质对象包含所有必需的属性 */
  private static ensureCompleteProperties(partial: Partial<StarProperties>): StarProperties {
    return {
      wuxing: partial.wuxing || '',
      yinyang: partial.yinyang || '中性',
      huaqi: partial.huaqi || '',
      function: partial.function || '',
      representative: partial.representative || '',
      corresponding: partial.corresponding || '',
      advantages: partial.advantages || [],
      disadvantages: partial.disadvantages || [],
      personality: partial.personality || [],
      career: partial.career || [],
      health: partial.health || [],
      relationships: partial.relationships || [],
      wealth: partial.wealth || [],
      brightnessDetails: partial.brightnessDetails || {},
      mutagenEffects: partial.mutagenEffects || {},
      combinations: partial.combinations || [],
      schoolDifferences: partial.schoolDifferences || []
    };
  }

  /** 根据星曜名称推断类型 */
  private static getStarType(starName: string): StarType {
    // 主星列表
    const mainStars = [
      '紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴',
      '贪狼', '巨门', '天相', '天梁', '七杀', '破军'
    ];

    // 吉星列表
    const auspiciousStars = [
      '文昌', '文曲', '左辅', '右弼', '天魁', '天钺', '禄存', '天马'
    ];

    // 煞星列表
    const inauspiciousStars = [
      '擎羊', '陀罗', '火星', '铃星', '地空', '地劫'
    ];

    if (mainStars.includes(starName)) {
      return 'zhuxing';
    } else if (auspiciousStars.includes(starName)) {
      return 'jixing';
    } else if (inauspiciousStars.includes(starName)) {
      return 'shaxing';
    } else {
      return 'zayao';
    }
  }

  /** 分析目录结构（占位方法） */
  static analyzeDirectoryStructure(): void {
    console.log('📁 分析紫薇星河目录结构...');
    // 这里可以添加实际的目录分析逻辑
    console.log('✅ 目录结构分析完成（功能待实现）');
  }
}
