declare module 'hls.js' {
  export type HlsEvent = string;

  export interface HlsConfig {
    lowLatencyMode?: boolean;
    enableWorker?: boolean;
  }

  export interface HlsErrorData {
    fatal?: boolean;
    [key: string]: unknown;
  }

  export default class Hls {
    static readonly Events: {
      MEDIA_ATTACHED: HlsEvent;
      ERROR: HlsEvent;
    };

    static isSupported(): boolean;

    constructor(config?: HlsConfig);

    attachMedia(media: HTMLMediaElement): void;

    loadSource(source: string): void;

    startLoad(): void;

    stopLoad(): void;

    destroy(): void;

    on(event: HlsEvent, handler: (eventName: HlsEvent, data?: HlsErrorData) => void): void;

    off(event: HlsEvent, handler: (eventName: HlsEvent, data?: HlsErrorData) => void): void;
  }
}

declare module 'dashjs' {
  export type DashEvent = string;

  export interface DashErrorEvent {
    [key: string]: unknown;
  }

  export interface MediaPlayerClass {
    initialize(element: HTMLMediaElement, source?: string, autoPlay?: boolean): void;

    play(): void;

    pause(): void;

    reset(): void;

    seek(time: number): void;

    updateSettings(settings: Record<string, unknown>): void;

    on(event: DashEvent, handler: (eventName: DashEvent, data?: unknown) => void): void;

    off(event: DashEvent, handler: (eventName: DashEvent, data?: unknown) => void): void;
  }

  export interface MediaPlayerFactory {
    create(): MediaPlayerClass;
    events: Record<string, DashEvent>;
  }

  export const MediaPlayer: {
    (): MediaPlayerFactory;
    events: Record<string, DashEvent>;
  };

  const dashjs: {
    MediaPlayer: typeof MediaPlayer;
  };

  export default dashjs;
}
