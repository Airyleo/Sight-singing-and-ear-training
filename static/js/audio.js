// Web Audio API 音频系统
class AudioSystem {
    constructor() {
        this.audioContext = null;
        this.oscillators = [];
        this.gainNodes = [];
        this.noteFrequencies = {
            'C': 261.63,
            'C#': 277.18,
            'D': 293.66,
            'D#': 311.13,
            'E': 329.63,
            'F': 349.23,
            'F#': 369.99,
            'G': 392.00,
            'G#': 415.30,
            'A': 440.00,
            'A#': 466.16,
            'B': 493.88
        };
        
        this.initAudioContext();
    }
    
    initAudioContext() {
        // 初始化 AudioContext
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }
    
    // 播放指定频率的音符
    playFrequency(frequency, duration = 1.0) {
        this.initAudioContext();
        
        // 创建振荡器
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        // 连接节点
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // 设置参数
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = 'sine'; // 可以切换为 'square', 'sawtooth', 'triangle'
        
        // 音量淡入淡出
        gainNode.gain.setValueAtTime(0.0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        // 启动和停止
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
        
        // 保存引用以便后续停止
        this.oscillators.push(oscillator);
        this.gainNodes.push(gainNode);
        
        // 清理资源
        oscillator.onended = () => {
            const index = this.oscillators.indexOf(oscillator);
            if (index > -1) {
                this.oscillators.splice(index, 1);
                this.gainNodes.splice(index, 1);
            }
        };
    }
    
    // 播放指定音符
    playNote(note, octave = 4, duration = 1.0) {
        let frequency = this.noteFrequencies[note];
        if (!frequency) return;
        
        // 根据八度调整频率
        frequency *= Math.pow(2, octave - 4);
        this.playFrequency(frequency, duration);
    }
    
    // 播放C大调音阶
    playCMajorScale() {
        const notes = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'];
        let startTime = this.audioContext.currentTime;
        
        notes.forEach((note, index) => {
            setTimeout(() => {
                this.playNote(note, 4, 0.5);
            }, index * 600);
        });
    }
    
    // 播放琶音
    playArpeggio() {
        const notes = ['C', 'E', 'G', 'C', 'G', 'E', 'C'];
        let startTime = this.audioContext.currentTime;
        
        notes.forEach((note, index) => {
            setTimeout(() => {
                this.playNote(note, 4, 0.6);
            }, index * 700);
        });
    }
    
    // 停止所有正在播放的音符
    stopAll() {
        this.oscillators.forEach(oscillator => {
            try {
                oscillator.stop();
            } catch (e) {
                // 忽略已停止的振荡器
            }
        });
        this.oscillators = [];
        this.gainNodes = [];
    }
}

// 初始化音频系统
const audioSystem = new AudioSystem();

// 暴露给全局作用域
window.audioSystem = audioSystem;