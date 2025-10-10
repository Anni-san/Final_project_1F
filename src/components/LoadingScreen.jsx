import React, { useEffect } from 'react';
import { useSpring, animated } from 'react-spring';
import './LoadingScreen.css';

const LoadingScreen = () => {
  const [styles, api] = useSpring(() => ({
    from: { opacity: 0, scale: 0.5, rotate: 0 },
    to: [
      { opacity: 1, scale: 1.2, rotate: 5 },
      { scale: 1, rotate: -5 },
      { scale: 1.1, rotate: 0 },
    ],
    config: { duration: 1500 },
    reset: true,
    loop: { reverse: true },
  }));

  const [textStyles, textApi] = useSpring(() => ({
    from: { opacity: 0, y: 50 },
    to: [
      { opacity: 1, y: 0 },
      { opacity: 0, y: -50 },
    ],
    config: { duration: 15000 },
    reset: true,
    loop: true,
  }));

  const [cropStyles, cropApi] = useSpring(() => ({
    from: { height: 0, opacity: 0 },
    to: { height: 60, opacity: 1 },
    config: { duration: 1500 },
    reset: true,
    loop: { reverse: true },
  }));

  useEffect(() => {
    api.start();
    textApi.start();
    cropApi.start();
  }, [api, textApi, cropApi]);

  return (
    <div className="loading-container">
      <animated.div
        className="text-animation"
        style={{
          ...textStyles,
          position: 'relative',
          textAlign: 'center',
          fontSize: '3rem',
          fontWeight: 'bold',
          color: '#2e7d32',
          textShadow: '0 0 10px #2e7d32, 0 0 20px #4caf50',
        }}
      >
        <span style={{ display: 'block' }}>Farm</span>
        <span style={{ display: 'block', margin: '10px 0' }}>X</span>
        <span style={{ display: 'block' }}>Chain</span>
      </animated.div>
      <animated.div
        className="crop-animation"
        style={{
          ...cropStyles,
          position: 'absolute',
          bottom: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '80px',
        }}
      >
        <div className="crop-stem"></div>
        <div className="crop-leaves"></div>
        <div className="crop-base"></div>
      </animated.div>
      <div className="loading-text">Loading...</div>
      <div className="tagline">Empowering Smart Agriculture 🌱</div>
    </div>
  );
};

export default LoadingScreen;