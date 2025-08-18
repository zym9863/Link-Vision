import * as THREE from 'three';
import { TransmissionState } from '../models/DataModels';
import type { TransmissionStateType } from '../models/DataModels';

/**
 * 动画控制器
 * 负责管理所有的动画效果和状态转换
 */
export class AnimationController {
  private scene: THREE.Scene;
  private onStateChange?: (state: TransmissionStateType, message: string) => void;
  
  // 3D对象
  private dataPacketGroup: THREE.Group | null = null;
  private frameHeaderGroup: THREE.Group | null = null;
  private frameTrailerGroup: THREE.Group | null = null;
  private completeFrameGroup: THREE.Group | null = null;
  
  // 动画状态
  private currentState: TransmissionStateType = TransmissionState.IDLE;
  private hasError = false;
  
  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  /**
   * 设置状态变化回调
   */
  public setStateChangeCallback(callback: (state: TransmissionStateType, message: string) => void): void {
    this.onStateChange = callback;
  }

  /**
   * 开始帧封装动画
   */
  public async startEncapsulation(): Promise<void> {
    if (this.currentState !== TransmissionState.IDLE) {
      return;
    }

    this.updateState(TransmissionState.ENCAPSULATING, '正在创建数据包...');
    
    try {
      // 1. 创建数据包
      await this.createDataPacket();
      await this.wait(1000);

      // 2. 添加帧头
      this.updateState(TransmissionState.ENCAPSULATING, '正在添加帧头...');
      await this.addFrameHeader();
      await this.wait(1000);

      // 3. 添加帧尾
      this.updateState(TransmissionState.ENCAPSULATING, '正在添加帧尾...');
      await this.addFrameTrailer();
      await this.wait(1000);

      // 4. 开始传输
      this.updateState(TransmissionState.TRANSMITTING, '开始传输数据帧...');
      await this.startTransmission();

    } catch (error) {
      this.updateState(TransmissionState.ERROR, '封装过程中发生错误');
      console.error('Encapsulation error:', error);
    }
  }

  /**
   * 注入传输错误
   */
  public injectError(): void {
    if (this.currentState === TransmissionState.TRANSMITTING && this.completeFrameGroup) {
      this.hasError = true;
      this.updateState(TransmissionState.ERROR, '传输过程中检测到错误！');
      
      // 创建错误视觉效果
      this.createErrorEffect();
    }
  }

  /**
   * 重置场景
   */
  public resetScene(): void {
    // 清除所有帧相关的对象
    [this.dataPacketGroup, this.frameHeaderGroup, this.frameTrailerGroup, this.completeFrameGroup]
      .forEach(group => {
        if (group) {
          this.scene.remove(group);
          this.disposeGroup(group);
        }
      });

    this.dataPacketGroup = null;
    this.frameHeaderGroup = null;
    this.frameTrailerGroup = null;
    this.completeFrameGroup = null;
    this.hasError = false;
    
    this.updateState(TransmissionState.IDLE, '场景已重置，准备开始新的演示');
  }

  /**
   * 创建数据包3D模型
   */
  private async createDataPacket(): Promise<void> {
    const geometry = new THREE.BoxGeometry(2, 1, 0.5);
    const material = new THREE.MeshLambertMaterial({ 
      color: 0x4a90e2,
      transparent: true,
      opacity: 0
    });
    
    const dataPacket = new THREE.Mesh(geometry, material);
    dataPacket.position.set(-6, 0, 0);
    dataPacket.castShadow = true;
    
    this.dataPacketGroup = new THREE.Group();
    this.dataPacketGroup.add(dataPacket);
    
    // 添加数据包标签
    this.addLabel(this.dataPacketGroup, '数据包\n(Data)', 0, 1.5, 0);
    
    this.scene.add(this.dataPacketGroup);
    
    // 淡入动画
    await this.animateOpacity(material, 0, 1, 800);
  }

  /**
   * 添加帧头
   */
  private async addFrameHeader(): Promise<void> {
    if (!this.dataPacketGroup) return;

    const geometry = new THREE.BoxGeometry(0.8, 1, 0.5);
    const material = new THREE.MeshLambertMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0
    });
    
    const header = new THREE.Mesh(geometry, material);
    header.castShadow = true;
    
    this.frameHeaderGroup = new THREE.Group();
    this.frameHeaderGroup.add(header);
    this.frameHeaderGroup.position.set(-8, 0, 0);
    
    // 添加帧头标签
    this.addLabel(this.frameHeaderGroup, '帧头\n(Header)', 0, 1.5, 0);
    
    this.scene.add(this.frameHeaderGroup);
    
    // 淡入并移动到数据包前面
    await Promise.all([
      this.animateOpacity(material, 0, 1, 800),
      this.animatePosition(this.frameHeaderGroup, { x: -8, y: 0, z: 0 }, { x: -7.4, y: 0, z: 0 }, 800)
    ]);
  }

  /**
   * 添加帧尾
   */
  private async addFrameTrailer(): Promise<void> {
    if (!this.dataPacketGroup) return;

    const geometry = new THREE.BoxGeometry(0.8, 1, 0.5);
    const material = new THREE.MeshLambertMaterial({ 
      color: 0x51cf66,
      transparent: true,
      opacity: 0
    });
    
    const trailer = new THREE.Mesh(geometry, material);
    trailer.castShadow = true;
    
    this.frameTrailerGroup = new THREE.Group();
    this.frameTrailerGroup.add(trailer);
    this.frameTrailerGroup.position.set(-4, 0, 0);
    
    // 添加帧尾标签
    this.addLabel(this.frameTrailerGroup, '帧尾\n(FCS)', 0, 1.5, 0);
    
    this.scene.add(this.frameTrailerGroup);
    
    // 淡入并移动到数据包后面
    await Promise.all([
      this.animateOpacity(material, 0, 1, 800),
      this.animatePosition(this.frameTrailerGroup, { x: -4, y: 0, z: 0 }, { x: -4.6, y: 0, z: 0 }, 800)
    ]);
    
    // 合并成完整帧
    await this.combineToFrame();
  }

  /**
   * 合并成完整帧
   */
  private async combineToFrame(): Promise<void> {
    if (!this.dataPacketGroup || !this.frameHeaderGroup || !this.frameTrailerGroup) return;

    this.completeFrameGroup = new THREE.Group();
    
    // 移除原有的标签，添加新的完整帧标签
    this.scene.remove(this.dataPacketGroup);
    this.scene.remove(this.frameHeaderGroup);
    this.scene.remove(this.frameTrailerGroup);
    
    // 重新创建合并后的帧
    const frameGeometry = new THREE.BoxGeometry(3.6, 1, 0.5);
    const frameMaterial = new THREE.MeshLambertMaterial({ color: 0x7bb3ff });
    const completeFrame = new THREE.Mesh(frameGeometry, frameMaterial);
    completeFrame.castShadow = true;
    
    this.completeFrameGroup.add(completeFrame);
    this.completeFrameGroup.position.set(-6, 0, 0);
    
    // 添加完整帧标签
    this.addLabel(this.completeFrameGroup, '完整数据帧\n(Complete Frame)', 0, 1.5, 0);
    
    this.scene.add(this.completeFrameGroup);
    
    await this.wait(500);
  }

  /**
   * 开始传输动画
   */
  private async startTransmission(): Promise<void> {
    if (!this.completeFrameGroup) return;

    // 从发送方移动到接收方
    await this.animatePosition(
      this.completeFrameGroup,
      { x: -6, y: 0, z: 0 },
      { x: 6, y: 0, z: 0 },
      2000
    );

    // 到达接收方后进行CRC校验
    this.updateState(TransmissionState.CHECKING, '正在进行CRC校验...');
    await this.performCRCCheck();
  }

  /**
   * 执行CRC校验
   */
  private async performCRCCheck(): Promise<void> {
    if (!this.completeFrameGroup) return;

    // 创建校验动画效果
    const originalMaterial = (this.completeFrameGroup.children[0] as THREE.Mesh).material as THREE.MeshLambertMaterial;
    
    // 闪烁效果表示正在校验
    for (let i = 0; i < 3; i++) {
      await this.animateColor(originalMaterial, 0x7bb3ff, 0xffd43b, 200);
      await this.animateColor(originalMaterial, 0xffd43b, 0x7bb3ff, 200);
    }

    if (this.hasError) {
      // 校验失败
      await this.animateColor(originalMaterial, 0x7bb3ff, 0xff6b6b, 500);
      this.updateState(TransmissionState.ERROR, 'CRC校验失败！帧被丢弃');
      
      // 帧被丢弃的动画
      await this.animateOpacity(originalMaterial, 1, 0, 1000);
      this.scene.remove(this.completeFrameGroup);
    } else {
      // 校验成功
      await this.animateColor(originalMaterial, 0x7bb3ff, 0x51cf66, 500);
      this.updateState(TransmissionState.SUCCESS, 'CRC校验成功！数据帧已接收');
    }
  }

  /**
   * 创建错误效果
   */
  private createErrorEffect(): void {
    if (!this.completeFrameGroup) return;

    // 在帧上创建错误指示器
    const errorGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const errorMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xff0000,
      transparent: true,
      opacity: 0.8
    });
    
    const errorIndicator = new THREE.Mesh(errorGeometry, errorMaterial);
    errorIndicator.position.set(0, 0, 0.6);
    this.completeFrameGroup.add(errorIndicator);

    // 错误指示器闪烁动画
    const animate = () => {
      if (errorIndicator.parent) {
        errorMaterial.opacity = Math.sin(Date.now() * 0.01) * 0.3 + 0.5;
        requestAnimationFrame(animate);
      }
    };
    animate();
  }

  /**
   * 添加文字标签
   */
  private addLabel(parent: THREE.Group, text: string, x: number, y: number, z: number): void {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 128;

    if (context) {
      context.fillStyle = 'rgba(0, 0, 0, 0.8)';
      context.fillRect(0, 0, 256, 128);
      
      context.fillStyle = 'white';
      context.font = '16px Microsoft YaHei, Arial';
      context.textAlign = 'center';
      
      const lines = text.split('\n');
      lines.forEach((line, index) => {
        context.fillText(line, 128, 50 + index * 20);
      });
    }

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.set(2, 1, 1);
    
    parent.add(sprite);
  }

  /**
   * 透明度动画
   */
  private animateOpacity(material: THREE.MeshLambertMaterial, from: number, to: number, duration: number): Promise<void> {
    return new Promise((resolve) => {
      const start = Date.now();
      const animate = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        
        material.opacity = from + (to - from) * progress;
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      animate();
    });
  }

  /**
   * 位置动画
   */
  private animatePosition(
    object: THREE.Group, 
    from: { x: number; y: number; z: number }, 
    to: { x: number; y: number; z: number }, 
    duration: number
  ): Promise<void> {
    return new Promise((resolve) => {
      const start = Date.now();
      const animate = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        
        object.position.x = from.x + (to.x - from.x) * progress;
        object.position.y = from.y + (to.y - from.y) * progress;
        object.position.z = from.z + (to.z - from.z) * progress;
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      animate();
    });
  }

  /**
   * 颜色动画
   */
  private animateColor(material: THREE.MeshLambertMaterial, from: number, to: number, duration: number): Promise<void> {
    return new Promise((resolve) => {
      const fromColor = new THREE.Color(from);
      const toColor = new THREE.Color(to);
      const start = Date.now();
      
      const animate = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        
        const currentColor = fromColor.clone().lerp(toColor, progress);
        material.color = currentColor;
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      animate();
    });
  }

  /**
   * 等待指定时间
   */
  private wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 更新状态
   */
  private updateState(state: TransmissionStateType, message: string): void {
    this.currentState = state;
    if (this.onStateChange) {
      this.onStateChange(state, message);
    }
  }

  /**
   * 清理Group资源
   */
  private disposeGroup(group: THREE.Group): void {
    group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach(material => material.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }

  /**
   * 获取当前状态
   */
  public getCurrentState(): TransmissionStateType {
    return this.currentState;
  }
}
