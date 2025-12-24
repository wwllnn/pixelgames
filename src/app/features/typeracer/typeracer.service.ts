import { Injectable } from '@angular/core';
import { Quote } from './typeracer.types';

@Injectable({ providedIn: 'root' })
export class TypeRacerService {
  
  private readonly quotes: Quote[] = [
    { 
      text: "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness.", 
      author: "Charles Dickens", 
      source: "A Tale of Two Cities", 
      year: "1859" 
    },
    { 
      text: "All that is gold does not glitter, Not all those who wander are lost; The old that is strong does not wither.", 
      author: "J.R.R. Tolkien", 
      source: "The Fellowship of the Ring", 
      year: "1954" 
    },
    { 
      text: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.", 
      author: "Jane Austen", 
      source: "Pride and Prejudice", 
      year: "1813" 
    },
    { 
      text: "The man in black fled across the desert, and the gunslinger followed.", 
      author: "Stephen King", 
      source: "The Gunslinger", 
      year: "1982" 
    },
    { 
      text: "It was a bright cold day in April, and the clocks were striking thirteen.", 
      author: "George Orwell", 
      source: "1984", 
      year: "1949" 
    },
    { 
      text: "I am no bird; and no net ensnares me: I am a free human being with an independent will.", 
      author: "Charlotte Brontë", 
      source: "Jane Eyre", 
      year: "1847" 
    },
    { 
      text: "There is some good in this world, and it's worth fighting for.", 
      author: "J.R.R. Tolkien", 
      source: "The Two Towers", 
      year: "1954" 
    },
    { 
      text: "Whatever our souls are made of, his and mine are the same.", 
      author: "Emily Brontë", 
      source: "Wuthering Heights", 
      year: "1847" 
    }
  ];

  getNewQuote(): Quote {
    return this.quotes[Math.floor(Math.random() * this.quotes.length)];
  }

  calculateStats(original: string, typed: string, startTime: number): { wpm: number, accuracy: number } {
    if (!startTime) return { wpm: 0, accuracy: 100 };

    const timeElapsedMinutes = (Date.now() - startTime) / 60000;
    const wordsTyped = typed.length / 5;
    const wpm = timeElapsedMinutes > 0 ? Math.round(wordsTyped / timeElapsedMinutes) : 0;

    let correctChars = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === original[i]) correctChars++;
    }
    const accuracy = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100;

    return { wpm, accuracy };
  }
}