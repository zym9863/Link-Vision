import { TransmissionState } from '../models/DataModels';
import type { TransmissionStateType } from '../models/DataModels';

/**
 * 用户界面控制器
 * 管理控制按钮和状态显示
 */
export class UIController {
  private startBtn: HTMLButtonElement;
  private errorBtn: HTMLButtonElement;
  private resetBtn: HTMLButtonElement;
  private helpBtn: HTMLButtonElement;
  private statusDisplay: HTMLElement;
  private helpModal: HTMLElement;
  private closeHelpBtn: HTMLButtonElement;
  
  private onStartEncapsulation?: () => void;
  private onInjectError?: () => void;
  private onResetScene?: () => void;

  constructor() {
    this.startBtn = document.getElementById('start-encapsulation') as HTMLButtonElement;
    this.errorBtn = document.getElementById('inject-error') as HTMLButtonElement;
    this.resetBtn = document.getElementById('reset-scene') as HTMLButtonElement;
    this.helpBtn = document.getElementById('help-btn') as HTMLButtonElement;
    this.statusDisplay = document.getElementById('status-display') as HTMLElement;
    this.helpModal = document.getElementById('help-modal') as HTMLElement;
    this.closeHelpBtn = document.getElementById('close-help') as HTMLButtonElement;
    
    this.initEventListeners();
    this.updateStatus(TransmissionState.IDLE, '等待开始...');
  }

  /**
   * 初始化事件监听器
   */
  private initEventListeners(): void {
    this.startBtn.addEventListener('click', () => {
      if (this.onStartEncapsulation) {
        this.onStartEncapsulation();
      }
    });

    this.errorBtn.addEventListener('click', () => {
      if (this.onInjectError) {
        this.onInjectError();
      }
    });

    this.resetBtn.addEventListener('click', () => {
      if (this.onResetScene) {
        this.onResetScene();
      }
    });

    // 帮助对话框事件
    this.helpBtn.addEventListener('click', () => {
      this.showHelpModal();
    });

    this.closeHelpBtn.addEventListener('click', () => {
      this.hideHelpModal();
    });

    // 点击模态框背景关闭
    this.helpModal.addEventListener('click', (event) => {
      if (event.target === this.helpModal) {
        this.hideHelpModal();
      }
    });

    // ESC键关闭帮助
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !this.helpModal.classList.contains('hidden')) {
        this.hideHelpModal();
      }
    });
  }

  /**
   * 显示帮助对话框
   */
  private showHelpModal(): void {
    this.helpModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  /**
   * 隐藏帮助对话框
   */
  private hideHelpModal(): void {
    this.helpModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  /**
   * 设置开始封装回调
   */
  public setStartEncapsulationCallback(callback: () => void): void {
    this.onStartEncapsulation = callback;
  }

  /**
   * 设置注入错误回调
   */
  public setInjectErrorCallback(callback: () => void): void {
    this.onInjectError = callback;
  }

  /**
   * 设置重置场景回调
   */
  public setResetSceneCallback(callback: () => void): void {
    this.onResetScene = callback;
  }

  /**
   * 更新状态显示
   */
  public updateStatus(state: TransmissionStateType, message: string): void {
    // 更新状态指示器
    const indicator = this.getOrCreateStatusIndicator();
    indicator.className = `status-indicator status-${this.getStatusClass(state)}`;
    
    // 更新状态文本
    this.statusDisplay.innerHTML = `
      ${indicator.outerHTML}
      <strong>${this.getStateDisplayName(state)}</strong><br>
      <span style="font-size: 12px; color: #ccc;">${message}</span>
    `;

    // 更新按钮状态
    this.updateButtonStates(state);
  }

  /**
   * 获取或创建状态指示器
   */
  private getOrCreateStatusIndicator(): HTMLElement {
    let indicator = document.querySelector('.status-indicator') as HTMLElement;
    if (!indicator) {
      indicator = document.createElement('span');
      indicator.className = 'status-indicator';
    }
    return indicator;
  }

  /**
   * 获取状态对应的CSS类名
   */
  private getStatusClass(state: TransmissionStateType): string {
    switch (state) {
      case TransmissionState.IDLE:
        return 'idle';
      case TransmissionState.ENCAPSULATING:
      case TransmissionState.TRANSMITTING:
      case TransmissionState.CHECKING:
        return 'working';
      case TransmissionState.SUCCESS:
        return 'success';
      case TransmissionState.ERROR:
        return 'error';
      default:
        return 'idle';
    }
  }

  /**
   * 获取状态显示名称
   */
  private getStateDisplayName(state: TransmissionStateType): string {
    switch (state) {
      case TransmissionState.IDLE:
        return '空闲状态';
      case TransmissionState.ENCAPSULATING:
        return '正在封装';
      case TransmissionState.TRANSMITTING:
        return '正在传输';
      case TransmissionState.CHECKING:
        return '正在校验';
      case TransmissionState.SUCCESS:
        return '传输成功';
      case TransmissionState.ERROR:
        return '传输错误';
      default:
        return '未知状态';
    }
  }

  /**
   * 更新按钮状态
   */
  private updateButtonStates(state: TransmissionStateType): void {
    switch (state) {
      case TransmissionState.IDLE:
        this.startBtn.disabled = false;
        this.errorBtn.disabled = true;
        this.resetBtn.disabled = false;
        break;
      
      case TransmissionState.ENCAPSULATING:
        this.startBtn.disabled = true;
        this.errorBtn.disabled = true;
        this.resetBtn.disabled = true;
        break;
      
      case TransmissionState.TRANSMITTING:
        this.startBtn.disabled = true;
        this.errorBtn.disabled = false;
        this.resetBtn.disabled = true;
        break;
      
      case TransmissionState.CHECKING:
        this.startBtn.disabled = true;
        this.errorBtn.disabled = true;
        this.resetBtn.disabled = true;
        break;
      
      case TransmissionState.SUCCESS:
      case TransmissionState.ERROR:
        this.startBtn.disabled = true;
        this.errorBtn.disabled = true;
        this.resetBtn.disabled = false;
        break;
    }
  }

  /**
   * 显示通知消息
   */
  public showNotification(message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info'): void {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--panel-bg);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 15px 20px;
      backdrop-filter: blur(10px);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      z-index: 1000;
      max-width: 300px;
      opacity: 0;
      transform: translateX(100%);
      transition: all 0.3s ease;
    `;
    
    notification.innerHTML = `
      <div style="color: white; font-size: 14px;">${message}</div>
    `;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
      notification.style.opacity = '1';
      notification.style.transform = 'translateX(0)';
    }, 100);
    
    // 自动移除
    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }
}
