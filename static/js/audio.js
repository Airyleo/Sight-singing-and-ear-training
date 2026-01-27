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
        
        // 音频采样配置
        this.useSamples = true; // 默认使用采样声音
        this.sampleBaseUrl = '/static/audio/piano/'; // 采样文件基础路径
        this.sampleFiles = {}; // 采样文件缓存
        this.sampleCache = {}; // 解码后的音频缓冲区缓存
        
        // 音频效果节点
        this.effectNodes = {
            eq: null,
            delay: null,
            reverb: null,
            masterGain: null
        };
        
        this.initAudioContext();
        // 初始化音频效果
        this.initAudioEffects();
        // 初始化采样系统
        this.initSampleSystem();
        // 预加载常用音符的采样文件
        this.preloadCommonSamples();
    }
    
    // 初始化音频效果
    initAudioEffects() {
        if (!this.audioContext) return;
        
        // 创建主增益节点
        this.effectNodes.masterGain = this.audioContext.createGain();
        this.effectNodes.masterGain.gain.value = 1.0;
        this.effectNodes.masterGain.connect(this.audioContext.destination);
        
        // 创建混响效果（使用卷积混响的简化版本）
        this.effectNodes.reverb = this.audioContext.createConvolver();
        // 创建一个简单的混响脉冲响应，更适合延音效果
        this.createSimpleReverbIR();
        
        // 连接效果链
        this.effectNodes.reverb.connect(this.effectNodes.masterGain);
    }
    
    // 创建简单的延音脉冲响应
    createSimpleReverbIR() {
        if (!this.audioContext || !this.effectNodes.reverb) return;
        
        // 创建延音脉冲响应，模拟钢琴踏板效果
        const sampleRate = this.audioContext.sampleRate;
        const length = sampleRate * 6.0; // 6秒延音，充分模拟踩下踏板的效果
        const impulse = this.audioContext.createBuffer(2, length, sampleRate);
        
        for (let channel = 0; channel < 2; channel++) {
            const channelData = impulse.getChannelData(channel);
            for (let i = 0; i < length; i++) {
                // 更慢的衰减曲线，模拟踩下踏板后的自然延音
                channelData[i] = Math.pow(1 - i / length, 1.2); // 更平缓的衰减，声音持续更久
            }
        }
        
        this.effectNodes.reverb.buffer = impulse;
    }
    
    initAudioContext() {
        // 初始化 AudioContext
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            // 重新初始化音频效果
            this.initAudioEffects();
        }
    }
    
    // 初始化采样系统
    initSampleSystem() {
        // 采样文件映射（根据README中的命名规则和用户反馈调整）
        this.sampleFiles = {
            // 低音区 (A0 - B1) - 对应A_2到B_1文件
            'A0': 'A_2.mp3',
            'B0': 'B_2.mp3',
            'C1': 'C_1.mp3',
            'C#1': 'C_1s.mp3',
            'Db1': 'C_1s.mp3',
            'D1': 'D_1.mp3',
            'D#1': 'D_1s.mp3',
            'Eb1': 'D_1s.mp3',
            'E1': 'E_1.mp3',
            'F1': 'F_1.mp3',
            'F#1': 'F_1s.mp3',
            'Gb1': 'F_1s.mp3',
            'G1': 'G_1.mp3',
            'G#1': 'G_1s.mp3',
            'Ab1': 'G_1s.mp3',
            'A1': 'A_1.mp3',
            'A#1': 'A_1s.mp3',
            'Bb1': 'A_1s.mp3',
            'B1': 'B_1.mp3',
            
            // 中音区 (C2 - B2) - 对应大写字母文件
            'C2': 'C.mp3',
            'C#2': 'Cs.mp3',
            'Db2': 'Cs.mp3',
            'D2': 'D.mp3',
            'D#2': 'Ds.mp3',
            'Eb2': 'Ds.mp3',
            'E2': 'E.mp3',
            'F2': 'F.mp3',
            'F#2': 'Fs.mp3',
            'Gb2': 'Fs.mp3',
            'G2': 'G.mp3',
            'G#2': 'Gs.mp3',
            'Ab2': 'Gs.mp3',
            'A2': 'A.mp3',
            'A#2': 'As.mp3',
            'Bb2': 'As.mp3',
            'B2': 'B.mp3',
            
            // 高音区 (C3 - B3) - 对应小写字母文件
            'C3': 'c.mp3',
            'C#3': 'cs.mp3',
            'Db3': 'cs.mp3',
            'D3': 'd.mp3',
            'D#3': 'ds.mp3',
            'Eb3': 'ds.mp3',
            'E3': 'e.mp3',
            'F3': 'f.mp3',
            'F#3': 'fs.mp3',
            'Gb3': 'fs.mp3',
            'G3': 'g.mp3',
            'G#3': 'gs.mp3',
            'Ab3': 'gs.mp3',
            'A3': 'aa.mp3', // 单小写字母用双小写字母表示
            'A#3': 'aas.mp3',
            'Bb3': 'aas.mp3',
            'B3': 'bb.mp3',
            
            // 超高音区 (C4 - B4) - 对应c1到b1文件（保持不变）
            'C4': 'c1.mp3',
            'C#4': 'c1s.mp3',
            'Db4': 'c1s.mp3',
            'D4': 'd1.mp3',
            'D#4': 'd1s.mp3',
            'Eb4': 'd1s.mp3',
            'E4': 'e1.mp3',
            'F4': 'f1.mp3',
            'F#4': 'f1s.mp3',
            'Gb4': 'f1s.mp3',
            'G4': 'g1.mp3',
            'G#4': 'g1s.mp3',
            'Ab4': 'g1s.mp3',
            'A4': 'a1.mp3',
            'A#4': 'a1s.mp3',
            'Bb4': 'a1s.mp3',
            'B4': 'b1.mp3',
            
            // 超高音区 (C5 - B5) - 对应c2到b2文件（保持不变）
            'C5': 'c2.mp3',
            'C#5': 'c2s.mp3',
            'Db5': 'c2s.mp3',
            'D5': 'd2.mp3',
            'D#5': 'd2s.mp3',
            'Eb5': 'd2s.mp3',
            'E5': 'e2.mp3',
            'F5': 'f2.mp3',
            'F#5': 'f2s.mp3',
            'Gb5': 'f2s.mp3',
            'G5': 'g2.mp3',
            'G#5': 'g2s.mp3',
            'Ab5': 'g2s.mp3',
            'A5': 'a2.mp3',
            'A#5': 'a2s.mp3',
            'Bb5': 'a2s.mp3',
            'B5': 'b2.mp3',
            
            // 超高音区 (C6 - B6) - 对应c3到b3文件（保持不变）
            'C6': 'c3.mp3',
            'C#6': 'c3s.mp3',
            'Db6': 'c3s.mp3',
            'D6': 'd3.mp3',
            'D#6': 'd3s.mp3',
            'Eb6': 'd3s.mp3',
            'E6': 'e3.mp3',
            'F6': 'f3.mp3',
            'F#6': 'f3s.mp3',
            'Gb6': 'f3s.mp3',
            'G6': 'g3.mp3',
            'G#6': 'g3s.mp3',
            'Ab6': 'g3s.mp3',
            'A6': 'a3.mp3',
            'A#6': 'a3s.mp3',
            'Bb6': 'a3s.mp3',
            'B6': 'b3.mp3',
            
            // 超高音区 (C7 - B7) - 对应c4到b4文件（保持不变）
            'C7': 'c4.mp3',
            'C#7': 'c4s.mp3',
            'Db7': 'c4s.mp3',
            'D7': 'd4.mp3',
            'D#7': 'd4s.mp3',
            'Eb7': 'd4s.mp3',
            'E7': 'e4.mp3',
            'F7': 'f4.mp3',
            'F#7': 'f4s.mp3',
            'Gb7': 'f4s.mp3',
            'G7': 'g4.mp3',
            'G#7': 'g4s.mp3',
            'Ab7': 'g4s.mp3',
            'A7': 'a4.mp3',
            'A#7': 'a4s.mp3',
            'Bb7': 'a4s.mp3',
            'B7': 'b4.mp3',
            
            // 最高音 (C8) - 对应c5文件（保持不变）
            'C8': 'c5.mp3'
        };
    }
    
    // 播放指定频率的音符（合成声音）
    playFrequency(frequency, duration = 1.0) {
        this.initAudioContext();
        
        // 创建振荡器
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        // 设置参数
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = 'sine';
        
        // 音量包络 - 模拟自然钢琴触键感
        const now = this.audioContext.currentTime;
        
        gainNode.gain.setValueAtTime(0.0, now);
        gainNode.gain.setTargetAtTime(0.5, now, 0.008); // 自然起音
        gainNode.gain.setTargetAtTime(0.25, now + 0.15, 0.1); // 15ms后自然衰减
        
        // 连接到效果节点
        oscillator.connect(gainNode);
        
        // 直接连接到主输出（干声）
        gainNode.connect(this.effectNodes.masterGain || this.audioContext.destination);
        
        // 添加混响效果（用于延音）
        if (this.effectNodes.reverb) {
            const reverbGain = this.audioContext.createGain();
            reverbGain.gain.value = 0.8;
            gainNode.connect(reverbGain);
            reverbGain.connect(this.effectNodes.reverb);
        }
        
        // 启动播放，让声音自然衰减
        oscillator.start(now);
        
        // 延长停止时间，让延音充分自然衰减
        oscillator.stop(now + 6.0);
        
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
    
    // 播放指定音符（支持采样文件和合成声音）
    playNote(note, octave = 4, duration = 1.0) {
        const fullNote = `${note}${octave}`;
        
        // 如果使用采样且采样文件存在，尝试使用采样播放
        if (this.useSamples && this.sampleFiles[fullNote]) {
            this.playSample(fullNote, duration);
        } else {
            // 否则使用合成声音
            let frequency = this.noteFrequencies[note];
            if (!frequency) return;
            
            // 根据八度调整频率
            frequency *= Math.pow(2, octave - 4);
            this.playFrequency(frequency, duration);
        }
    }
    
    // 播放采样文件
    async playSample(fullNote, duration = 1.0) {
        this.initAudioContext();
        
        try {
            // 检查缓存中是否已有解码的音频缓冲区
            if (!this.sampleCache[fullNote]) {
                // 加载并解码音频文件
                console.log('Loading sample for:', fullNote, 'from:', this.sampleBaseUrl + this.sampleFiles[fullNote]);
                const response = await fetch(this.sampleBaseUrl + this.sampleFiles[fullNote]);
                
                if (!response.ok) {
                    throw new Error(`Failed to load sample: ${response.status} ${response.statusText}`);
                }
                
                const arrayBuffer = await response.arrayBuffer();
                this.sampleCache[fullNote] = await this.audioContext.decodeAudioData(arrayBuffer);
                console.log('Sample loaded successfully:', fullNote);
            }
            
            // 创建音频源
            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();
            
            // 设置缓冲区
            source.buffer = this.sampleCache[fullNote];
            
            // 音量包络 - 模拟自然钢琴触键感
            const now = this.audioContext.currentTime;
            
            gainNode.gain.setValueAtTime(0.0, now);
            gainNode.gain.setTargetAtTime(0.7, now, 0.008); // 自然起音
            gainNode.gain.setTargetAtTime(0.35, now + 0.15, 0.1); // 15ms后自然衰减
            
            // 连接到效果节点
            source.connect(gainNode);
            
            // 直接连接到主输出（干声）
            gainNode.connect(this.effectNodes.masterGain || this.audioContext.destination);
        
        // 添加混响效果（用于延音）
            if (this.effectNodes.reverb) {
                const reverbGain = this.audioContext.createGain();
                reverbGain.gain.value = 0.8;
                gainNode.connect(reverbGain);
                reverbGain.connect(this.effectNodes.reverb);
            }
            
            // 启动播放，让声音自然衰减
            source.start(now);
            
            // 延长播放时间，让延音充分自然衰减
            source.stop(now + 6.0);
        } catch (error) {
            console.error('Error playing sample:', error, 'for note:', fullNote);
            // 播放失败时回退到合成声音
            const note = fullNote.slice(0, -1);
            const octave = parseInt(fullNote.slice(-1));
            this.playNote(note, octave, duration);
        }
    }
    
    // 切换音频模式（true: 使用采样，false: 使用合成声音）
    setAudioMode(useSamples) {
        this.useSamples = useSamples;
    }
    
    // 获取当前音频模式
    getAudioMode() {
        return this.useSamples;
    }
    
    // 预加载常用音符的采样文件
    preloadCommonSamples() {
        // 预加载C大调常用音符的采样文件（根据新的映射规则）
        const commonNotes = ['C2', 'D2', 'E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'C6', 'C7'];
        
        commonNotes.forEach(note => {
            if (this.sampleFiles[note]) {
                // 尝试预加载采样文件
                console.log('Preloading sample for:', note, 'from:', this.sampleBaseUrl + this.sampleFiles[note]);
                fetch(this.sampleBaseUrl + this.sampleFiles[note])
                    .then(response => response.arrayBuffer())
                    .then(arrayBuffer => this.audioContext.decodeAudioData(arrayBuffer))
                    .then(audioBuffer => {
                        this.sampleCache[note] = audioBuffer;
                        console.log('Sample preloaded successfully:', note);
                    })
                    .catch(error => {
                        console.warn('Failed to preload sample:', note, error);
                    });
            } else {
                console.warn('Sample file not found for:', note);
            }
        });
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