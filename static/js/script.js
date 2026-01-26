// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 初始化频率选择器
    initFrequencySelector();
    
    // 初始化口号轮播
    initSloganCarousel();
    
    // 初始化音阶练习页面
    initScalePractice();
    
    // 初始化自由训练页面
    initFreeTraining();
});

// 初始化频率选择器
function initFrequencySelector() {
    const slider = document.getElementById('frequency-slider');
    const valueDisplay = document.getElementById('frequency-value');
    const playButton = document.getElementById('play-note');
    
    if (!slider || !valueDisplay || !playButton) return;
    
    // 更新显示值
    slider.addEventListener('input', function() {
        const frequency = this.value;
        valueDisplay.textContent = frequency + ' Hz';
    });
    
    // 播放按钮点击事件
    playButton.addEventListener('click', function() {
        const frequency = parseFloat(slider.value);
        audioSystem.playFrequency(frequency, 1.0);
    });
    
    // 滑块拖动时播放音效（可选，增加交互体验）
    slider.addEventListener('input', function() {
        const frequency = parseFloat(this.value);
        // 短暂播放低音量的音效，增强交互感
        audioSystem.playFrequency(frequency, 0.1);
    });
}

// 初始化口号轮播
function initSloganCarousel() {
    const carousel = document.querySelector('.slogan-carousel');
    if (!carousel) return;
    
    const items = carousel.querySelectorAll('.slogan-item');
    if (items.length === 0) return;
    
    let currentIndex = 0;
    
    function showNextItem() {
        // 隐藏当前项目
        items[currentIndex].classList.remove('active');
        
        // 计算下一个索引
        currentIndex = (currentIndex + 1) % items.length;
        
        // 显示下一个项目
        items[currentIndex].classList.add('active');
    }
    
    // 初始状态：显示第一个项目
    items[0].classList.add('active');
    
    // 设置轮播间隔（3秒）
    setInterval(showNextItem, 3000);
}

// 初始化音阶练习页面
function initScalePractice() {
    const scaleDisplay = document.querySelector('.scale-display');
    if (!scaleDisplay) return;
    
    // 单个音符按钮
    const noteButtons = document.querySelectorAll('.note-btn');
    noteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const note = this.getAttribute('data-note');
            audioSystem.playNote(note, 4, 1.0);
        });
    });
    
    // 播放完整音阶
    const playScaleBtn = document.getElementById('play-scale');
    if (playScaleBtn) {
        playScaleBtn.addEventListener('click', function() {
            audioSystem.playCMajorScale();
        });
    }
    
    // 播放琶音
    const playArpeggioBtn = document.getElementById('play-arpeggio');
    if (playArpeggioBtn) {
        playArpeggioBtn.addEventListener('click', function() {
            audioSystem.playArpeggio();
        });
    }
}

// 初始化自由训练页面
function initFreeTraining() {
    const pianoKeyboard = document.querySelector('.piano-keyboard');
    if (!pianoKeyboard) return;
    
    // 生成钢琴键盘
    generatePianoKeyboard(pianoKeyboard);
    
    // 录音功能（简化版）
    const recordBtn = document.getElementById('record');
    const playBackBtn = document.getElementById('play-back');
    const clearBtn = document.getElementById('clear');
    
    let isRecording = false;
    let recordedNotes = [];
    
    if (recordBtn && playBackBtn && clearBtn) {
        recordBtn.addEventListener('click', function() {
            isRecording = !isRecording;
            this.textContent = isRecording ? '停止录音' : '开始录音';
            this.classList.toggle('btn-danger', isRecording);
            this.classList.toggle('btn-primary', !isRecording);
        });
        
        playBackBtn.addEventListener('click', function() {
            playBackRecordedNotes(recordedNotes);
        });
        
        clearBtn.addEventListener('click', function() {
            recordedNotes = [];
            alert('录音已清除');
        });
    }
}

// 生成钢琴键盘
function generatePianoKeyboard(container) {
    const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const blackKeys = ['C#', 'D#', '', 'F#', 'G#', 'A#', ''];
    
    // 生成一个八度的钢琴键盘
    for (let i = 0; i < 7; i++) {
        // 白键
        const whiteKey = document.createElement('div');
        whiteKey.className = 'key white';
        whiteKey.textContent = whiteKeys[i];
        whiteKey.dataset.note = whiteKeys[i];
        whiteKey.dataset.octave = '4';
        
        // 白键点击事件
        whiteKey.addEventListener('click', function() {
            const note = this.dataset.note;
            const octave = parseInt(this.dataset.octave);
            audioSystem.playNote(note, octave, 1.0);
            
            // 添加按下效果
            this.classList.add('active');
            setTimeout(() => {
                this.classList.remove('active');
            }, 100);
        });
        
        container.appendChild(whiteKey);
        
        // 黑键（如果有的话）
        if (blackKeys[i]) {
            const blackKey = document.createElement('div');
            blackKey.className = 'key black';
            blackKey.textContent = blackKeys[i];
            blackKey.dataset.note = blackKeys[i];
            blackKey.dataset.octave = '4';
            
            // 黑键点击事件
            blackKey.addEventListener('click', function(e) {
                e.stopPropagation(); // 防止触发白键事件
                const note = this.dataset.note;
                const octave = parseInt(this.dataset.octave);
                audioSystem.playNote(note, octave, 1.0);
                
                // 添加按下效果
                this.classList.add('active');
                setTimeout(() => {
                    this.classList.remove('active');
                }, 100);
            });
            
            container.appendChild(blackKey);
        }
    }
}

// 播放录音（简化版）
function playBackRecordedNotes(notes) {
    if (notes.length === 0) {
        alert('没有录音内容');
        return;
    }
    
    notes.forEach((note, index) => {
        setTimeout(() => {
            audioSystem.playNote(note.note, note.octave, note.duration);
        }, index * 500);
    });
}

// 添加一些键盘快捷键支持
document.addEventListener('keydown', function(e) {
    // 简单的键盘映射，对应C大调音阶
    const keyMap = {
        'a': 'C',
        's': 'D',
        'd': 'E',
        'f': 'F',
        'g': 'G',
        'h': 'A',
        'j': 'B',
        'k': 'C'
    };
    
    const note = keyMap[e.key.toLowerCase()];
    if (note) {
        e.preventDefault();
        audioSystem.playNote(note, 4, 1.0);
    }
});