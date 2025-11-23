
import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Settings, X } from 'lucide-react';
import './Timer.css';

const DEFAULT_MODES = {
    focus: { label: 'Lunch', minutes: 60, color: 'var(--primary-color)' },
    short: { label: 'Short Break', minutes: 15, color: 'var(--secondary-color)' },
    long: { label: 'Long Break', minutes: 25, color: '#A8C5E6' },
};

const Timer = () => {
    const [modes, setModes] = useState(DEFAULT_MODES);
    const [mode, setMode] = useState('focus');
    const [timeLeft, setTimeLeft] = useState(DEFAULT_MODES.focus.minutes * 60);
    const [isActive, setIsActive] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const totalTime = modes[mode].minutes * 60;
    const progress = (timeLeft / totalTime) * 100;

    // Circle properties
    const size = 320;
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prevTime) => {
                    if (prevTime <= 1) {
                        setIsActive(false);
                        return 0;
                    }
                    return prevTime - 1;
                });
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isActive]);

    const toggleTimer = () => setIsActive(!isActive);

    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(modes[mode].minutes * 60);
    };

    const changeMode = (newMode) => {
        setMode(newMode);
        setIsActive(false);
        setTimeLeft(modes[newMode].minutes * 60);
    };

    const handleTimeChange = (modeKey, newMinutes) => {
        const minutes = Math.max(1, Math.min(120, parseInt(newMinutes) || 1));
        setModes(prev => ({
            ...prev,
            [modeKey]: { ...prev[modeKey], minutes }
        }));

        // If we're editing the current mode, update the timer immediately if not active
        if (mode === modeKey && !isActive) {
            setTimeLeft(minutes * 60);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')} `;
    };

    return (
        <div className="timer-container fade-in" style={{ '--current-color': modes[mode].color }}>
            <div className="header-controls">
                <div className="mode-selector">
                    {Object.keys(modes).map((m) => (
                        <button
                            key={m}
                            className={`mode - btn ${mode === m ? 'active' : ''} `}
                            onClick={() => changeMode(m)}
                        >
                            {modes[m].label}
                        </button>
                    ))}
                </div>
                <button className="settings-btn" onClick={() => setShowSettings(true)}>
                    <Settings size={20} />
                </button>
            </div>

            <div className="timer-display">
                <svg width={size} height={size} className="progress-ring">
                    <circle
                        stroke="#E0E0E0"
                        strokeWidth={strokeWidth}
                        fill="transparent"
                        r={radius}
                        cx={size / 2}
                        cy={size / 2}
                    />
                    <circle
                        className="progress-ring__circle"
                        stroke="var(--current-color)"
                        strokeWidth={strokeWidth}
                        fill="transparent"
                        r={radius}
                        cx={size / 2}
                        cy={size / 2}
                        style={{
                            strokeDasharray: `${circumference} ${circumference} `,
                            strokeDashoffset: strokeDashoffset,
                        }}
                    />
                </svg>

                <div className="time-text">
                    <h1 className={isActive ? 'breathe-anim' : ''}>{formatTime(timeLeft)}</h1>
                    <p className="status-text">{isActive ? 'RELAX' : 'Ready?'}</p>
                </div>
            </div>

            <div className="controls">
                <button className="control-btn main-btn" onClick={toggleTimer}>
                    {isActive ? <Pause size={32} /> : <Play size={32} fill="currentColor" />}
                </button>
                <button className="control-btn reset-btn" onClick={resetTimer}>
                    <RotateCcw size={24} />
                </button>
            </div>

            {showSettings && (
                <div className="settings-overlay fade-in">
                    <div className="settings-modal">
                        <div className="settings-header">
                            <h2>Timer Settings</h2>
                            <button className="close-btn" onClick={() => setShowSettings(false)}>
                                <X size={24} />
                            </button>
                        </div>
                        <div className="settings-content">
                            {Object.keys(modes).map((m) => (
                                <div key={m} className="setting-item">
                                    <label>{modes[m].label}</label>
                                    <div className="input-wrapper">
                                        <input
                                            type="number"
                                            value={modes[m].minutes}
                                            onChange={(e) => handleTimeChange(m, e.target.value)}
                                            min="1"
                                            max="120"
                                        />
                                        <span>min</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Timer;
