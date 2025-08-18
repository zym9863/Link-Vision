import * as THREE from 'three';

/**
 * 性能监控和优化工具
 */
export class PerformanceMonitor {
  private frameCount = 0;
  private lastTime = 0;
  private fps = 0;
  private isMonitoring = false;

  /**
   * 开始监控FPS
   */
  public startMonitoring(): void {
    this.isMonitoring = true;
    this.lastTime = performance.now();
    this.monitorFrame();
  }

  /**
   * 停止监控
   */
  public stopMonitoring(): void {
    this.isMonitoring = false;
  }

  /**
   * 监控帧率
   */
  private monitorFrame(): void {
    if (!this.isMonitoring) return;

    const currentTime = performance.now();
    this.frameCount++;

    if (currentTime >= this.lastTime + 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
      this.frameCount = 0;
      this.lastTime = currentTime;
      
      // 在控制台显示FPS（开发模式）
      if (import.meta.env.DEV) {
        console.log(`FPS: ${this.fps}`);
      }
    }

    requestAnimationFrame(() => this.monitorFrame());
  }

  /**
   * 获取当前FPS
   */
  public getFPS(): number {
    return this.fps;
  }

  /**
   * 检测设备性能等级
   */
  public static detectPerformanceLevel(): 'low' | 'medium' | 'high' {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') as WebGLRenderingContext;
    
    if (!gl) {
      return 'low';
    }

    try {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        
        // 根据GPU信息判断性能等级
        if (typeof renderer === 'string') {
          if (renderer.includes('Intel')) {
            return 'medium';
          } else if (renderer.includes('NVIDIA') || renderer.includes('AMD')) {
            return 'high';
          }
        }
      }
    } catch (error) {
      console.warn('无法获取GPU信息:', error);
    }

    // 基于其他因素判断
    const memory = (navigator as any).deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    
    if (memory >= 8 && cores >= 8) {
      return 'high';
    } else if (memory >= 4 && cores >= 4) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  /**
   * 获取优化建议
   */
  public static getOptimizationSuggestions(performanceLevel: string): string[] {
    switch (performanceLevel) {
      case 'low':
        return [
          '建议关闭阴影效果以提升性能',
          '降低渲染质量设置',
          '减少动画复杂度'
        ];
      case 'medium':
        return [
          '可以启用基础阴影效果',
          '使用中等渲染质量'
        ];
      case 'high':
        return [
          '可以启用所有视觉效果',
          '使用最高渲染质量',
          '启用高级动画效果'
        ];
      default:
        return [];
    }
  }
}

/**
 * 资源管理器
 */
export class ResourceManager {
  private static textures: Map<string, THREE.Texture> = new Map();
  private static geometries: Map<string, THREE.BufferGeometry> = new Map();
  private static materials: Map<string, THREE.Material> = new Map();

  /**
   * 获取或创建纹理
   */
  public static getTexture(key: string, creator: () => THREE.Texture): THREE.Texture {
    if (!this.textures.has(key)) {
      this.textures.set(key, creator());
    }
    return this.textures.get(key)!;
  }

  /**
   * 获取或创建几何体
   */
  public static getGeometry(key: string, creator: () => THREE.BufferGeometry): THREE.BufferGeometry {
    if (!this.geometries.has(key)) {
      this.geometries.set(key, creator());
    }
    return this.geometries.get(key)!;
  }

  /**
   * 获取或创建材质
   */
  public static getMaterial(key: string, creator: () => THREE.Material): THREE.Material {
    if (!this.materials.has(key)) {
      this.materials.set(key, creator());
    }
    return this.materials.get(key)!;
  }

  /**
   * 清理资源
   */
  public static dispose(): void {
    this.textures.forEach(texture => texture.dispose());
    this.geometries.forEach(geometry => geometry.dispose());
    this.materials.forEach(material => material.dispose());
    
    this.textures.clear();
    this.geometries.clear();
    this.materials.clear();
  }
}

/**
 * 错误处理器
 */
export class ErrorHandler {
  private static errorCount = 0;
  private static maxErrors = 10;

  /**
   * 处理Three.js相关错误
   */
  public static handleThreeError(error: Error, context: string): void {
    this.errorCount++;
    
    console.error(`Three.js Error in ${context}:`, error);
    
    if (this.errorCount >= this.maxErrors) {
      this.showFatalError('检测到过多错误，请刷新页面重试');
    }
  }

  /**
   * 显示致命错误
   */
  private static showFatalError(message: string): void {
    const errorElement = document.createElement('div');
    errorElement.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #ff6b6b;
      color: white;
      padding: 20px;
      border-radius: 8px;
      z-index: 9999;
      text-align: center;
    `;
    errorElement.innerHTML = `
      <h3>应用错误</h3>
      <p>${message}</p>
      <button onclick="location.reload()" style="
        padding: 8px 16px;
        background: white;
        color: #ff6b6b;
        border: none;
        border-radius: 4px;
        cursor: pointer;
      ">刷新页面</button>
    `;
    
    document.body.appendChild(errorElement);
  }
}
