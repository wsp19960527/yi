import { Star, StarProperties } from '../../types/Star';

/** 星曜数据库 */
export class StarDatabase {
  private stars: Map<string, Star> = new Map();
  private properties: Map<string, StarProperties> = new Map();
  
  /** 添加星曜到数据库 */
  addStar(star: Star): void {
    this.stars.set(star.name, star);
  }

  /** 添加星曜性质到数据库 */
  addProperties(starName: string, properties: StarProperties): void {
    this.properties.set(starName, properties);
    
    // 更新星曜对象的性质
    const star = this.stars.get(starName);
    if (star) {
      star.properties = properties;
    }
  }

  /** 获取星曜信息 */
  getStar(starName: string): Star | undefined {
    return this.stars.get(starName);
  }

  /** 获取星曜性质 */
  getProperties(starName: string): StarProperties | undefined {
    return this.properties.get(starName);
  }

  /** 获取所有星曜 */
  getAllStars(): Star[] {
    return Array.from(this.stars.values());
  }

  /** 根据类型筛选星曜 */
  getStarsByType(type: string): Star[] {
    return this.getAllStars().filter(star => star.type === type);
  }

  /** 搜索星曜 */
  searchStars(keyword: string): Star[] {
    const lowerKeyword = keyword.toLowerCase();
    return this.getAllStars().filter(star => 
      star.name.toLowerCase().includes(lowerKeyword) ||
      (star.properties && 
        (star.properties.wuxing.toLowerCase().includes(lowerKeyword) ||
         star.properties.function.toLowerCase().includes(lowerKeyword)))
    );
  }

  /** 导出数据库到JSON */
  exportToJSON(): string {
    const data = {
      stars: this.getAllStars(),
      properties: Object.fromEntries(this.properties)
    };
    return JSON.stringify(data, null, 2);
  }

  /** 从JSON导入数据库 */
  importFromJSON(json: string): void {
    const data = JSON.parse(json);
    
    if (data.stars && Array.isArray(data.stars)) {
      data.stars.forEach((star: Star) => {
        this.addStar(star);
      });
    }
    
    if (data.properties && typeof data.properties === 'object') {
      Object.entries(data.properties).forEach(([starName, properties]) => {
        this.addProperties(starName, properties as StarProperties);
      });
    }
  }
}

/** 全局星曜数据库实例 */
export const starDatabase = new StarDatabase();