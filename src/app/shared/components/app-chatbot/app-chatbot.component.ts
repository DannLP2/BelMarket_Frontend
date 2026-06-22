import { Component, inject, signal, ElementRef, ViewChild, Input, OnInit, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ChatbotService, ChatMessage } from '../../../core/services/chatbot.service';
import { AppSettingsService } from '../../../core/services/app-settings.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app-chatbot.component.html',
  styles: [`
    .chat-window-animation { animation: windowIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
    @keyframes windowIn { 0% { opacity: 0; transform: scale(0.7) translateY(30px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
    .typing-dot { animation: typing 1.4s infinite ease-in-out; }
    .typing-dot:nth-child(1) { animation-delay: 0s; }
    .typing-dot:nth-child(2) { animation-delay: 0.2s; }
    .typing-dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes typing { 0%, 100% { transform: translateY(0); opacity: 0.5; } 50% { transform: translateY(-3px); opacity: 1; } }
    .listening-pulse { animation: pulsemic 1.5s infinite ease-in-out; }
    @keyframes pulsemic { 0% { box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.7); transform: scale(1); } 70% { box-shadow: 0 0 0 10px rgba(244, 63, 94, 0); transform: scale(1.05); } 100% { box-shadow: 0 0 0 0 rgba(244, 63, 94, 0); transform: scale(1); } }
  `]
})
export class AppChatbotComponent implements OnInit {
  private chatbotService = inject(ChatbotService);
  private appSettingsService = inject(AppSettingsService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  @Input() mode: 'CLIENT' | 'ADMIN' | 'DELIVERY' = 'CLIENT';

  isOpen = signal(false);
  isTyping = signal(false);
  inputText = signal('');
  messages = signal<ChatMessage[]>([]);
  isListening = signal<boolean>(false);
  private recognition: any;

  ngOnInit() {
    this.initializeGreeting();
    this.initVoiceRecognition();
  }

  private initVoiceRecognition() {
    if (!isPlatformBrowser(this.platformId)) return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.lang = 'es-ES';
      this.recognition.interimResults = true;

      this.recognition.onstart = () => this.isListening.set(true);
      this.recognition.onend = () => {
        this.isListening.set(false);
        // Auto-send if there is content
        if (this.inputText().trim().length > 5) {
          setTimeout(() => this.sendMessage(), 500);
        }
      };

      this.recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        this.inputText.set(transcript);
      };

      this.recognition.onerror = (event: any) => {
        this.isListening.set(false);
        this.handleRecognitionError(event.error);
      };
    }
  }

  private handleRecognitionError(error: string) {
    let message = 'Error en el reconocimiento de voz.';
    
    switch (error) {
      case 'network':
        message = 'Se requiere conexión a internet para el reconocimiento de voz.';
        break;
      case 'not-allowed':
      case 'service-not-allowed':
        message = 'Permiso de micrófono denegado.';
        break;
      case 'no-speech':
        message = 'No se detectó ninguna voz.';
        return; // Don't show toast for silence usually
      case 'aborted':
        return; // Normal disruption
    }

    this.toastService.error(message, 3000);
    console.error('Speech recognition error:', error);
  }

  toggleVoiceRecognition() {
    if (!this.recognition) {
      alert('Tu navegador no soporta el reconocimiento de voz.');
      return;
    }

    if (this.isListening()) {
      this.recognition.stop();
    } else {
      this.inputText.set('');
      this.recognition.start();
    }
  }

  private initializeGreeting() {
    let greetingText = '';
    
    if (this.mode === 'ADMIN') {
      greetingText = '¡Hola, **Administrador**! Soy **Mía**, tu asistente de inteligencia de negocios. 📊\n\n' +
        'Puedo asistirte con:\n' +
        '- 📈 **Rendimiento**: Resumen de ventas y rentabilidad.\n' +
        '- ⚠️ **Inventario**: Alertas de stock y productos críticos.\n' +
        '- 👥 **Usuarios**: Snapshot de actividad de clientes.\n\n' +
        '¿Qué métrica deseas auditar hoy?';
    } else if (this.mode === 'DELIVERY') {
      greetingText = '¡Bienvenido! Soy **Mía**, tu asistente de logística y despacho. 🚚\n\n' +
        'Estoy lista para ayudarte con:\n' +
        '- 📦 **Pedidos**: Consultar entregas pendientes.\n' +
        '- 📍 **Rutas**: Estados de despacho y optimización.\n\n' +
        '¿Cómo va la operación de hoy?';
    } else {
      const storeName = this.appSettingsService.settings()?.storeName || 'BelMarket';
      greetingText = `¡Hola! Soy **Mía** ✨, tu asistente personal en **${storeName}**.\n\n` +
        '¿En qué puedo apoyarte hoy?\n' +
        '- 🔍 **Productos**: Búsqueda avanzada y stock en tiempo real.\n' +
        '- 📦 **Servicios**: Costos de envío, tiempos y políticas.\n' +
        '- 🛒 **Cuenta**: Gestiona tus [Pedidos](/my-reservations).\n' +
        '- 📱 **Ayuda**: Contacto directo con [Soporte](/help-center).\n\n' +
        'Dime, ¿qué estás buscando?';
    }

    this.messages.set([{
      text: greetingText,
      segments: this.parseMarkdown(greetingText),
      isBot: true,
      timestamp: new Date()
    }]);
  }

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  @ViewChild('chatContainer') private chatContainer!: ElementRef;

  // We expose settings to selectively render the button
  settings = this.appSettingsService.settings;

  toggleChat() {
    this.isOpen.update(v => !v);
    if(this.isOpen()) {
      setTimeout(() => this.scrollToBottom(), 100);
    }
  }

  sendMessage() {
    const text = this.inputText().trim();
    if (!text || this.isTyping()) return;

    // Add user message
    this.messages.update(msgs => [...msgs, {
      text,
      segments: this.parseMarkdown(text),
      isBot: false,
      timestamp: new Date()
    }]);

    this.inputText.set('');
    this.isTyping.set(true);
    this.scrollToBottom();

    this.chatbotService.askBot(text, this.mode).subscribe({
      next: (res) => {
        this.isTyping.set(false);
        this.messages.update(msgs => [...msgs, {
          text: res.response,
          segments: this.parseMarkdown(res.response),
          isBot: true,
          timestamp: new Date()
        }]);
        this.scrollToBottom();
      },
      error: (err) => {
        this.isTyping.set(false);
        const errorMsg = 'Lo siento, estoy teniendo problemas de conexión. Por favor intenta más tarde.';
        this.messages.update(msgs => [...msgs, {
          text: errorMsg,
          segments: [{ type: 'text', content: errorMsg }],
          isBot: true,
          timestamp: new Date()
        }]);
        this.scrollToBottom();
      }
    });
  }

  handleKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.sendMessage();
    }
  }

  private scrollToBottom() {
    if (this.chatContainer) {
      setTimeout(() => {
        const el = this.chatContainer.nativeElement;
        el.scrollTop = el.scrollHeight;
      }, 50);
    }
  }

  private parseMarkdown(text: string): { type: 'text' | 'link' | 'image' | 'bold' | 'italic' | 'list-item'; content: string; url?: string }[] {
    if (!text) return [];

    const segments: { type: 'text' | 'link' | 'image' | 'bold' | 'italic' | 'list-item'; content: string; url?: string }[] = [];
    const lines = text.split('\n');
    
    lines.forEach((line, index) => {
      // Improved regex: trim spaces and match start of list
      const listMatch = line.trim().match(/^(?:-|\*|\d+\.)\s+(.+)$/);
      
      if (listMatch) {
        // We push a 'list-item' type with the content already parsed for inline markdown
        // For simplicity in the flat segment list, we'll prefix the content
        const contentText = listMatch[1];
        const subSegments = this.parseInLineMarkdown(contentText);
        
        // Mark the first sub-segment as a list item to trigger the bullet in UI
        if (subSegments.length > 0) {
          subSegments[0] = { ...subSegments[0], type: 'list-item' as any };
        }
        segments.push(...subSegments);
      } else {
        segments.push(...this.parseInLineMarkdown(line));
      }

      if (index < lines.length - 1) {
        segments.push({ type: 'text', content: '\n' });
      }
    });

    return segments;
  }

  private parseInLineMarkdown(text: string): { type: 'text' | 'link' | 'image' | 'bold' | 'italic' | 'list-item'; content: string; url?: string }[] {
    let currentSegments: { type: 'text' | 'link' | 'image' | 'bold' | 'italic' | 'list-item'; content: string; url?: string }[] = [{ type: 'text', content: text }];

    // Handle Images and Links first
    currentSegments = this.splitSegments(currentSegments, /(!?)\[([^\]]+)\]\(([^)]+)\)/g, (match) => {
      const isImage = match[1] === '!';
      return { 
        type: isImage ? 'image' : 'link', 
        content: match[2], 
        url: match[3] 
      };
    });

    // Handle Bold (**text**)
    currentSegments = this.splitSegments(currentSegments, /\*\*([^*]+)\*\*/g, (match) => ({
      type: 'bold',
      content: match[1]
    }));

    // Handle Italics (*text*)
    currentSegments = this.splitSegments(currentSegments, /\*([^*]+)\*/g, (match) => ({
      type: 'italic',
      content: match[1]
    }));

    return currentSegments;
  }

  private splitSegments(
    segments: any[], 
    regex: RegExp, 
    mapFn: (match: RegExpExecArray) => any
  ): any[] {
    const result: any[] = [];
    
    segments.forEach(segment => {
      if (segment.type !== 'text') {
        result.push(segment);
        return;
      }

      let lastIndex = 0;
      let match;
      const text = segment.content;
      regex.lastIndex = 0; // Reset regex to avoid state issues

      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
          result.push({ type: 'text', content: text.substring(lastIndex, match.index) });
        }
        result.push(mapFn(match));
        lastIndex = regex.lastIndex;
      }

      if (lastIndex < text.length) {
        result.push({ type: 'text', content: text.substring(lastIndex) });
      }
    });

    return result;
  }

  navigate(url?: string) {
    if (url) {
      if (url.startsWith('http')) {
        window.open(url, '_blank');
      } else {
        this.router.navigateByUrl(url);
      }
    }
  }
}
