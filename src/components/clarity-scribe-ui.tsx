"use client";

import { useState, useEffect, useRef } from 'react';
import { Mic, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";

interface CustomWindow extends Window {
  SpeechRecognition: any;
  webkitSpeechRecognition: any;
}
declare let window: CustomWindow;

export function ClarityScribeUI() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef('');

  const { toast } = useToast();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscriptRef.current += event.results[i][0].transcript + ' ';
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setTranscript(finalTranscriptRef.current + interimTranscript);
    };

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      toast({
        variant: "destructive",
        title: "Transcription Error",
        description: `An error occurred: ${event.error}. Please check microphone permissions.`,
      });
    };

    recognitionRef.current = recognition;
  }, [toast]);

  useEffect(() => {
    if (!isSupported && typeof window !== 'undefined') {
        toast({
            variant: "destructive",
            title: "Browser Not Supported",
            description: "Real-time transcription is not available in this browser.",
        });
    }
  }, [isSupported, toast]);

  const toggleListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (isListening) {
      recognition.stop();
    } else {
      finalTranscriptRef.current = '';
      setTranscript('');
      recognition.start();
    }
  };

  const clearTranscript = () => {
    finalTranscriptRef.current = '';
    setTranscript('');
  };

  return (
    <Card className="w-full h-[60vh] flex flex-col shadow-xl border-none bg-card">
      <CardContent className="flex-grow p-4 sm:p-6">
        <ScrollArea className="h-full w-full pr-4">
          <p className="text-lg leading-relaxed whitespace-pre-wrap text-foreground/90">
            {transcript || (
              <span className="text-muted-foreground">
                Press the microphone button to start a new transcription...
              </span>
            )}
          </p>
        </ScrollArea>
      </CardContent>
      <CardFooter className="flex justify-center items-center p-4 sm:p-6 border-t bg-card/50 rounded-b-lg">
        <div className="flex items-center gap-4 sm:gap-6">
          <Button
            variant="outline"
            size="icon"
            onClick={clearTranscript}
            disabled={!transcript && !isListening}
            aria-label="Clear text"
            className="w-14 h-14 rounded-full disabled:opacity-50"
          >
            <Trash2 className="h-6 w-6" />
          </Button>
          
          <Button
            size="lg"
            className={cn(
              "rounded-full w-20 h-20 shadow-lg transform transition-all duration-200 ease-in-out hover:scale-105",
              "focus-visible:ring-offset-4 focus-visible:ring-offset-card",
              isListening ? "bg-red-600 hover:bg-red-700 animate-pulse" : "bg-primary hover:bg-primary/90"
            )}
            onClick={toggleListening}
            aria-label={isListening ? "Stop listening" : "Start listening"}
            disabled={!isSupported}
          >
            <Mic className="h-8 w-8" />
          </Button>
          
          <div className="w-14 h-14" /> {}
        </div>
      </CardFooter>
    </Card>
  );
}
