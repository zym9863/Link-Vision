/**
 * 数据链路层帧模型
 * 表示数据链路层的完整帧结构
 */
export interface Frame {
  header: FrameHeader;  // 帧头
  data: DataPacket;     // 数据部分
  trailer: FrameTrailer; // 帧尾
  hasError: boolean;    // 是否包含错误
}

/**
 * 帧头模型
 * 包含MAC地址信息
 */
export interface FrameHeader {
  destinationMAC: string;  // 目标MAC地址
  sourceMAC: string;       // 源MAC地址
  type: string;            // 帧类型
}

/**
 * 数据包模型
 * 表示从上层传递下来的数据
 */
export interface DataPacket {
  id: string;              // 数据包ID
  content: string;         // 数据内容
  size: number;            // 数据大小（字节）
}

/**
 * 帧尾模型
 * 包含CRC校验信息
 */
export interface FrameTrailer {
  fcs: string;             // 帧检验序列 (Frame Check Sequence)
  isValid: boolean;        // CRC校验是否有效
}

/**
 * 网络节点模型
 * 表示发送和接收端设备
 */
export interface NetworkNode {
  id: string;              // 节点ID
  name: string;            // 节点名称
  macAddress: string;      // MAC地址
  position: { x: number; y: number; z: number }; // 3D位置
  type: 'sender' | 'receiver'; // 节点类型
}

/**
 * 传输状态常量
 */
export const TransmissionState = {
  IDLE: 'idle',
  ENCAPSULATING: 'encapsulating',
  TRANSMITTING: 'transmitting',
  CHECKING: 'checking',
  SUCCESS: 'success',
  ERROR: 'error'
} as const;

export type TransmissionStateType = typeof TransmissionState[keyof typeof TransmissionState];

/**
 * 动画配置
 */
export interface AnimationConfig {
  duration: number;        // 动画持续时间（毫秒）
  easing: string;          // 缓动函数
  delay: number;           // 延迟时间（毫秒）
}
