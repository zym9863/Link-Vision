import './style.css';
import { LinkVisionApp } from './core/LinkVisionApp';

/**
 * 链路视界应用入口
 */
console.log('正在初始化链路视界...');

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', () => {
  try {
    // 创建并启动应用
    const app = new LinkVisionApp('three-container');
    
    // 添加全局错误处理
    window.addEventListener('error', (event) => {
      console.error('应用运行时错误:', event.error);
    });
    
    // 添加卸载处理
    window.addEventListener('beforeunload', () => {
      app.dispose();
    });
    
    console.log('链路视界初始化完成！');
    
  } catch (error) {
    console.error('应用初始化失败:', error);
    
    // 显示错误信息给用户
    const appContainer = document.getElementById('app');
    if (appContainer) {
      appContainer.innerHTML = `
        <div style="
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          color: white;
          text-align: center;
          flex-direction: column;
        ">
          <h2>应用初始化失败</h2>
          <p>请刷新页面重试，或检查浏览器控制台获取详细错误信息。</p>
          <button onclick="location.reload()" style="
            padding: 10px 20px;
            background: #4a90e2;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
          ">刷新页面</button>
        </div>
      `;
    }
  }
});
