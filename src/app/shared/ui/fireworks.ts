import { Firework, Particle } from '../../core/models/game.types';

export function generateFireworks(count: number = 12): Firework[] {
  const colors = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6', '#ffffff'];
  const fw: Firework[] = [];
  
  for (let i = 0; i < count; i++) {
    const color = colors[Math.floor(Math.random() * colors.length)];
    const particles: Particle[] = [];
    
    // Generate 24 particles per explosion
    for (let j = 0; j < 24; j++) {
      const angle = (Math.PI * 2 * Math.random());
      const velocity = 40 + Math.random() * 80; 
      particles.push({
        tx: (Math.cos(angle) * velocity) + 'px',
        ty: (Math.sin(angle) * velocity) + 'px',
        color: color
      });
    }
    
    fw.push({ 
      id: i, 
      left: Math.random() * 80 + 10 + '%', 
      top: Math.random() * 60 + 10 + '%', 
      particles, 
      animationDelay: Math.random() * 0.8 + 's' 
    });
  }
  
  return fw;
}