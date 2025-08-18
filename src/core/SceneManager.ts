import * as THREE from 'three';
import { TransmissionState } from '../models/DataModels';
import type { Frame, NetworkNode, TransmissionStateType } from '../models/DataModels';

/**
 * 3D场景管理器
 * 负责管理Three.js场景、渲染器、相机等核心组件
 */
export class SceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private container: HTMLElement;
  
  // 场景对象
  private senderNode: THREE.Group | null = null;
  private receiverNode: THREE.Group | null = null;
  private dataPacket: THREE.Group | null = null;
  private frameHeader: THREE.Group | null = null;
  private frameTrailer: THREE.Group | null = null;
  private transmissionPath: THREE.Line | null = null;
  
  // 动画相关
  private animationMixer: THREE.AnimationMixer | null = null;
  private animationId: number | null = null;
  
  // 状态
  private currentState: TransmissionStateType = TransmissionState.IDLE;
  private onStateChange?: (state: TransmissionStateType, message: string) => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera();
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    this.initScene();
    this.initLights();
    this.initNodes();
    this.startRenderLoop();
  }

  /**
   * 初始化场景
   */
  private initScene(): void {
    // 设置渲染器
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // 设置相机
    this.camera.position.set(0, 5, 15);
    this.camera.lookAt(0, 0, 0);
    this.camera.fov = 45;
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.near = 0.1;
    this.camera.far = 1000;
    this.camera.updateProjectionMatrix();

    // 设置场景背景
    const gradientTexture = this.createGradientTexture();
    this.scene.background = gradientTexture;

    // 监听窗口大小变化
    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  /**
   * 创建渐变背景纹理
   */
  private createGradientTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 512;
    canvas.height = 512;

    if (context) {
      const gradient = context.createLinearGradient(0, 0, 0, 512);
      gradient.addColorStop(0, '#1e1e2e');
      gradient.addColorStop(1, '#2a2a4a');
      
      context.fillStyle = gradient;
      context.fillRect(0, 0, 512, 512);
    }

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  /**
   * 初始化灯光
   */
  private initLights(): void {
    // 环境光
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    this.scene.add(ambientLight);

    // 主光源
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    this.scene.add(directionalLight);

    // 补充光源
    const pointLight = new THREE.PointLight(0x4a90e2, 0.5, 50);
    pointLight.position.set(-5, 5, 5);
    this.scene.add(pointLight);
  }

  /**
   * 初始化网络节点
   */
  private initNodes(): void {
    // 创建发送方节点
    this.senderNode = this.createNetworkNode('发送方', 0x4a90e2);
    this.senderNode.position.set(-8, 0, 0);
    this.scene.add(this.senderNode);

    // 创建接收方节点
    this.receiverNode = this.createNetworkNode('接收方', 0x51cf66);
    this.receiverNode.position.set(8, 0, 0);
    this.scene.add(this.receiverNode);

    // 创建传输路径
    this.createTransmissionPath();
  }

  /**
   * 创建网络节点3D模型
   */
  private createNetworkNode(label: string, color: number): THREE.Group {
    const group = new THREE.Group();

    // 创建电脑主体
    const computerGeometry = new THREE.BoxGeometry(2, 1.5, 1);
    const computerMaterial = new THREE.MeshLambertMaterial({ color });
    const computer = new THREE.Mesh(computerGeometry, computerMaterial);
    computer.castShadow = true;
    computer.receiveShadow = true;
    group.add(computer);

    // 创建显示器
    const monitorGeometry = new THREE.BoxGeometry(1.8, 1.2, 0.1);
    const monitorMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
    const monitor = new THREE.Mesh(monitorGeometry, monitorMaterial);
    monitor.position.set(0, 0, 0.6);
    group.add(monitor);

    // 创建屏幕
    const screenGeometry = new THREE.PlaneGeometry(1.5, 1);
    const screenMaterial = new THREE.MeshBasicMaterial({ 
      color: 0x003366
    });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.set(0, 0, 0.66);
    group.add(screen);

    // 添加文字标签
    this.addTextLabel(group, label, 0, 2, 0);

    return group;
  }

  /**
   * 创建传输路径
   */
  private createTransmissionPath(): void {
    const points = [
      new THREE.Vector3(-6, 0, 0),
      new THREE.Vector3(6, 0, 0)
    ];
    
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ 
      color: 0x7bb3ff,
      linewidth: 3,
      transparent: true,
      opacity: 0.6
    });
    
    this.transmissionPath = new THREE.Line(geometry, material);
    this.scene.add(this.transmissionPath);
  }

  /**
   * 添加文字标签
   */
  private addTextLabel(parent: THREE.Group, text: string, x: number, y: number, z: number): void {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;

    if (context) {
      context.fillStyle = 'rgba(0, 0, 0, 0.8)';
      context.fillRect(0, 0, 256, 64);
      
      context.fillStyle = 'white';
      context.font = '20px Microsoft YaHei, Arial';
      context.textAlign = 'center';
      context.fillText(text, 128, 40);
    }

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.set(2, 0.5, 1);
    
    parent.add(sprite);
  }

  /**
   * 窗口大小变化处理
   */
  private onWindowResize(): void {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }

  /**
   * 开始渲染循环
   */
  private startRenderLoop(): void {
    const animate = () => {
      this.animationId = requestAnimationFrame(animate);
      
      if (this.animationMixer) {
        this.animationMixer.update(0.016);
      }
      
      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }

  /**
   * 设置状态变化回调
   */
  public setStateChangeCallback(callback: (state: TransmissionStateType, message: string) => void): void {
    this.onStateChange = callback;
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
   * 获取场景对象（供其他组件使用）
   */
  public getScene(): THREE.Scene {
    return this.scene;
  }

  /**
   * 获取当前状态
   */
  public getCurrentState(): TransmissionStateType {
    return this.currentState;
  }

  /**
   * 清理资源
   */
  public dispose(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    this.renderer.dispose();
    window.removeEventListener('resize', this.onWindowResize.bind(this));
  }
}
