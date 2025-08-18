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
  
  // 统计元素
  private packetCountEl: HTMLElement;
  private successCountEl: HTMLElement;
  private errorCountEl: HTMLElement;
  
  // 统计数据
  private stats = {
    packets: 0,
    success: 0,
    errors: 0
  };
  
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
    
    // 初始化统计元素
    this.packetCountEl = document.getElementById('packet-count') as HTMLElement;
    this.successCountEl = document.getElementById('success-count') as HTMLElement;
    this.errorCountEl = document.getElementById('error-count') as HTMLElement;
    
    this.initEventListeners();
    this.updateStatus(TransmissionState.IDLE, '等待开始...');
    this.initAnimations();
  }

  /**
   * 初始化事件监听器
   */
  private initEventListeners(): void {
    // 添加按钮点击动画
    this.startBtn.addEventListener('click', () => {
      this.addButtonClickEffect(this.startBtn);
      if (this.onStartEncapsulation) {
        this.incrementPacketCount();
        this.onStartEncapsulation();
      }
    });

    this.errorBtn.addEventListener('click', () => {
      this.addButtonClickEffect(this.errorBtn);
      if (this.onInjectError) {
        this.onInjectError();
      }
    });

    this.resetBtn.addEventListener('click', () => {
      this.addButtonClickEffect(this.resetBtn);
      if (this.onResetScene) {
        this.resetStats();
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
    
    // 更新状态文本带动画
    const statusContent = `
      <div class="status-content" style="animation: fadeIn 0.3s ease-in;">
        ${indicator.outerHTML}
        <strong>${this.getStateDisplayName(state)}</strong>
        <p class="status-message">${message}</p>
      </div>
    `;
    
    this.statusDisplay.innerHTML = statusContent;

    // 更新按钮状态
    this.updateButtonStates(state);
    
    // 更新统计（根据状态）
    if (state === TransmissionState.SUCCESS) {
      this.incrementSuccessCount();
    } else if (state === TransmissionState.ERROR) {
      this.incrementErrorCount();
    }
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
   * 初始化动画效果
   */
  private initAnimations(): void {
    // 添加CSS动画样式
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes buttonPulse {
        0% { transform: scale(1); }
        50% { transform: scale(0.95); }
        100% { transform: scale(1); }
      }
      @keyframes numberIncrement {
        0% { transform: scale(1); color: inherit; }
        50% { transform: scale(1.2); color: var(--accent-color); }
        100% { transform: scale(1); color: inherit; }
      }
      .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: rippleEffect 0.6s ease-out;
      }
      @keyframes rippleEffect {
        to {
          transform: scale(4);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * 添加按钮点击效果
   */
  private addButtonClickEffect(button: HTMLElement): void {
    button.style.animation = 'buttonPulse 0.3s ease';
    setTimeout(() => {
      button.style.animation = '';
    }, 300);
  }

  /**
   * 增加数据包计数
   */
  private incrementPacketCount(): void {
    this.stats.packets++;
    this.updateStatWithAnimation(this.packetCountEl, this.stats.packets);
  }

  /**
   * 增加成功计数
   */
  private incrementSuccessCount(): void {
    this.stats.success++;
    this.updateStatWithAnimation(this.successCountEl, this.stats.success);
  }

  /**
   * 增加错误计数
   */
  private incrementErrorCount(): void {
    this.stats.errors++;
    this.updateStatWithAnimation(this.errorCountEl, this.stats.errors);
  }

  /**
   * 重置统计
   */
  private resetStats(): void {
    this.stats = { packets: 0, success: 0, errors: 0 };
    this.updateStatWithAnimation(this.packetCountEl, 0);
    this.updateStatWithAnimation(this.successCountEl, 0);
    this.updateStatWithAnimation(this.errorCountEl, 0);
  }

  /**
   * 带动画更新统计数值
   */
  private updateStatWithAnimation(element: HTMLElement, value: number): void {
    element.style.animation = 'numberIncrement 0.4s ease';
    element.textContent = value.toString();
    setTimeout(() => {
      element.style.animation = '';
    }, 400);
  }

  /**
   * 显示通知消息
   */
  public showNotification(message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info'): void {
    // 添加不同类型的颜色
    const colors = {
      info: 'var(--primary-color)',
      success: 'var(--success-color)',
      warning: 'var(--warning-color)',
      error: 'var(--error-color)'
    };
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, var(--panel-bg), rgba(30, 30, 50, 0.95));
      border: 1px solid ${colors[type]};
      border-left: 4px solid ${colors[type]};
      border-radius: 12px;
      padding: 16px 20px;
      backdrop-filter: blur(20px);
      box-shadow: 
        0 10px 40px rgba(0, 0, 0, 0.4),
        0 0 20px ${colors[type]}33;
      z-index: 1000;
      max-width: 320px;
      opacity: 0;
      transform: translateX(100%);
      transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
    `;
    
    // 添加图标和消息
    const icons = {
      info: '🔔',
      success: '✅',
      warning: '⚠️',
      error: '❌'
    };
    
    notification.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 20px; filter: drop-shadow(0 0 5px ${colors[type]});">${icons[type]}</span>
        <div style="color: white; font-size: 14px; flex: 1;">${message}</div>
      </div>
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
