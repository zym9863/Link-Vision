import { SceneManager } from './SceneManager';
import { AnimationController } from '../animations/AnimationController';
import { UIController } from '../ui/UIController';
import { TransmissionState } from '../models/DataModels';
import type { TransmissionStateType } from '../models/DataModels';

/**
 * 链路视界主应用程序
 * 集成所有组件，提供统一的接口
 */
export class LinkVisionApp {
  private sceneManager!: SceneManager;
  private animationController!: AnimationController;
  private uiController!: UIController;
  private container: HTMLElement;

  constructor(containerId: string) {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`容器元素 ${containerId} 未找到`);
    }
    
    this.container = container;
    this.initializeComponents();
    this.setupEventHandlers();
    
    console.log('链路视界应用已启动');
  }

  /**
   * 初始化所有组件
   */
  private initializeComponents(): void {
    // 初始化3D场景管理器
    this.sceneManager = new SceneManager(this.container);
    
    // 初始化动画控制器
    this.animationController = new AnimationController(this.sceneManager.getScene());
    
    // 初始化UI控制器
    this.uiController = new UIController();
    
    // 设置状态变化回调
    this.animationController.setStateChangeCallback((state, message) => {
      this.uiController.updateStatus(state, message);
      this.handleStateChange(state, message);
    });
  }

  /**
   * 设置事件处理器
   */
  private setupEventHandlers(): void {
    // 开始封装按钮
    this.uiController.setStartEncapsulationCallback(() => {
      this.startEncapsulation();
    });

    // 注入错误按钮
    this.uiController.setInjectErrorCallback(() => {
      this.injectError();
    });

    // 重置场景按钮
    this.uiController.setResetSceneCallback(() => {
      this.resetScene();
    });
  }

  /**
   * 开始帧封装演示
   */
  private async startEncapsulation(): Promise<void> {
    try {
      this.uiController.showNotification('开始数据链路层封装演示', 'info');
      await this.animationController.startEncapsulation();
    } catch (error) {
      console.error('封装演示失败:', error);
      this.uiController.showNotification('封装演示过程中发生错误', 'error');
    }
  }

  /**
   * 注入传输错误
   */
  private injectError(): void {
    this.animationController.injectError();
    this.uiController.showNotification('已注入传输错误', 'warning');
  }

  /**
   * 重置场景
   */
  private resetScene(): void {
    this.animationController.resetScene();
    this.uiController.showNotification('场景已重置', 'success');
  }

  /**
   * 处理状态变化
   */
  private handleStateChange(state: string, message: string): void {
    console.log(`状态变化: ${state} - ${message}`);
    
    // 根据状态执行特定操作
    switch (state) {
      case TransmissionState.SUCCESS:
        this.uiController.showNotification('数据传输成功完成！', 'success');
        break;
      case TransmissionState.ERROR:
        this.uiController.showNotification('检测到传输错误！', 'error');
        break;
    }
  }

  /**
   * 销毁应用
   */
  public dispose(): void {
    if (this.sceneManager) {
      this.sceneManager.dispose();
    }
    console.log('链路视界应用已关闭');
  }
}
