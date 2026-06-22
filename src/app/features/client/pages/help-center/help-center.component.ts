import { Component, signal, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SupportService } from '../../../../core/services/support.service';
import { ToastService } from '../../../../core/services/toast.service';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { AppSettingsService } from '../../../../core/services/app-settings.service';

@Component({
  selector: 'app-help-center',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AppButtonComponent, ScrollRevealDirective],
  template: `
    <div class="min-h-screen bg-white/50 dark:bg-gray-900/40 backdrop-blur-xl border border-gray-100 dark:border-gray-800 m-4 sm:m-6 lg:m-8 rounded-[3rem] relative overflow-hidden pt-16 md:pt-24 pb-20 px-4 sm:px-6 lg:px-8 shadow-2xl">
      
      <div class="max-w-7xl mx-auto space-y-12" appScrollReveal revealClass="reveal-visible">
        
        <!-- Header con Tooltip -->
        <div class="text-center relative z-20">
          <h1 class="text-3xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tight outfit-font flex flex-wrap items-center justify-center gap-3 md:gap-4">
            <div>Centro de <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-amber-500">Ayuda</span></div>
            <div class="relative group/help inline-block z-50">
               <button class="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-all shadow-sm relative top-[1px]">
                  <span class="material-icons-outlined text-base md:text-xl">help_outline</span>
               </button>
               <!-- minimalist assist tooltip -->
               <div class="absolute left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-0 top-full mt-3 w-64 p-5 bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-gray-800 opacity-0 invisible group-hover/help:opacity-100 group-hover/help:visible transition-all duration-300 z-[100] transform group-hover/help:translate-y-0 translate-y-2 whitespace-normal origin-top">
                  <div class="space-y-4 font-sans normal-case tracking-normal text-left">
                     <div class="flex items-start gap-3">
                        <span class="material-icons-outlined text-lg text-primary-500 mt-0.5">verified_user</span> 
                        <p class="text-[11px] md:text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                           Tus solicitudes están encriptadas y protegidas por nuestro equipo.
                        </p>
                     </div>
                     <div class="flex items-start gap-3">
                        <span class="material-icons-outlined text-lg text-emerald-500 mt-0.5">support_agent</span> 
                        <p class="text-[11px] md:text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                           Garantizamos respuestas ágiles de soporte real.
                        </p>
                     </div>
                  </div>
                  <div class="absolute -top-1.5 left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-10 w-3 h-3 bg-white dark:bg-gray-900 border-t border-l border-gray-100 dark:border-gray-800 rotate-45"></div>
               </div>
            </div>
          </h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm md:text-lg font-medium max-w-2xl mx-auto leading-relaxed">
            ¿Tienes alguna duda o inconveniente? Nuestro equipo está listo para asistirte en lo que necesites de forma segura.
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-start relative z-10 w-full">
          
          <!-- COLUMNA IZQUIERDA: Seguridad & FAQ -->
          <div class="lg:col-span-2 space-y-8">
            <!-- Security Info Card -->
            <div class="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-white/10 dark:to-white/5 rounded-[2.5rem] p-8 md:p-10 text-white shadow-2xl relative overflow-hidden">
               <div class="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
               <div class="relative z-10 space-y-6">
                 <div class="w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-center text-primary-400 shadow-inner">
                    <span class="material-icons-outlined text-3xl">shield</span>
                 </div>
                 <div>
                    <h3 class="text-xl font-black uppercase tracking-tight mb-2">Soporte Protegido</h3>
                    <p class="text-[11px] md:text-xs text-white/70 font-medium leading-relaxed">
                       Toda la información proporcionada a través de este formulario está asegurada mediante protocolos de encriptación de grado militar. Solo el personal de soporte VIP de {{ appSettingsService.settings()?.storeName || 'BelMarket' }} tiene acceso.
                    </p>
                 </div>
                 <div class="flex items-center gap-2 pt-4 border-t border-white/10">
                    <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span class="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-400">Agentes En Línea</span>
                 </div>
               </div>
            </div>

            <!-- FAQ Accordion -->
            <div>
               <div class="flex items-center gap-2 px-2 mb-4">
                 <span class="material-icons-outlined text-sm text-gray-400">help</span>
                 <h4 class="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-gray-400">Preguntas Frecuentes</h4>
               </div>
               <div class="space-y-3">
                  <div *ngFor="let faq of faqs; let i = index" 
                       class="bg-white dark:bg-gray-900/50 rounded-3xl border transition-all duration-300 relative overflow-hidden" 
                       [class]="activeFaq() === i ? 'border-primary-500/30 shadow-md !bg-white dark:!bg-gray-900' : 'border-gray-100 dark:border-gray-800 shadow-sm hover:border-gray-200 dark:hover:border-gray-700'">
                    
                    <div class="absolute left-0 top-0 bottom-0 w-1 bg-primary-500 transition-all duration-300 origin-bottom" [class]="activeFaq() === i ? 'scale-y-100' : 'scale-y-0'"></div>
                    
                    <button (click)="toggleFaq(i)" class="w-full px-5 py-4 flex items-center justify-between text-left focus:outline-none group">
                      <span class="font-black text-[11px] sm:text-xs text-gray-900 dark:text-white uppercase tracking-tight pr-4 group-hover:text-primary-500 transition-colors">{{ faq.question }}</span>
                      <span class="material-icons-outlined text-gray-400 group-hover:text-primary-500 transition-transform duration-300" [class.rotate-180]="activeFaq() === i" [class.text-primary-500]="activeFaq() === i">expand_more</span>
                    </button>
                    
                    <div class="grid transition-all duration-300 ease-in-out" 
                         [ngClass]="activeFaq() === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'">
                       <div class="overflow-hidden">
                         <div class="px-5 pb-5 text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 font-medium leading-relaxed border-t border-gray-50 dark:border-gray-800/60 pt-4 mt-1">
                            {{ faq.answer }}
                         </div>
                       </div>
                    </div>
                  </div>
               </div>
            </div>
          </div>

          <!-- COLUMNA DERECHA: Formulario Seguro -->
          <div class="lg:col-span-3">
            <div class="bg-white/80 dark:bg-gray-900/60 rounded-[3rem] shadow-2xl shadow-primary-500/5 border border-white dark:border-gray-800 p-6 sm:p-8 md:p-12 relative overflow-hidden backdrop-blur-xl">
              <!-- Background Elements -->
              <div class="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
              <div class="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none translate-y-1/2 -translate-x-1/2"></div>

              <div class="flex items-center justify-between mb-8 relative z-10 border-b border-gray-100 dark:border-gray-800 pb-5">
                 <h2 class="text-xl font-black text-gray-900 dark:text-white tracking-tight uppercase">Enviar Solicitud</h2>
                 <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                    <span class="material-icons-outlined text-[14px]">lock</span>
                    <span class="text-[8px] sm:text-[9px] font-black uppercase tracking-widest">Enlace Seguro</span>
                 </div>
              </div>

              <!-- Form Section -->
              <form [formGroup]="helpForm" (ngSubmit)="onSubmit()" class="relative z-10 space-y-6">
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <!-- Name -->
                  <div class="space-y-2">
                    <label class="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Nombre Completo</label>
                    <div class="relative group">
                      <span class="absolute left-4 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 group-focus-within:text-primary-500 transition-colors text-[20px]">person</span>
                      <input type="text" formControlName="name" placeholder="Ej. Juan Pérez"
                             class="w-full pl-12 pr-4 h-12 rounded-2xl bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-xs sm:text-sm text-gray-900 dark:text-white transition-all outline-none shadow-sm">
                    </div>
                    <p *ngIf="isInvalid('name')" class="text-[10px] font-bold text-rose-500 ml-2 animate-fade-in">Este campo es obligatorio</p>
                  </div>

                  <!-- Email -->
                  <div class="space-y-2">
                    <label class="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Correo Electrónico</label>
                    <div class="relative group">
                      <span class="absolute left-4 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 group-focus-within:text-primary-500 transition-colors text-[20px]">alternate_email</span>
                      <input type="email" formControlName="email" placeholder="ejemplo@correo.com"
                             class="w-full pl-12 pr-4 h-12 rounded-2xl bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-xs sm:text-sm text-gray-900 dark:text-white transition-all outline-none shadow-sm">
                    </div>
                    <p *ngIf="isInvalid('email')" class="text-[10px] font-bold text-rose-500 ml-2 animate-fade-in">Ingresa un correo válido</p>
                  </div>
                </div>

                <!-- Request Type -->
                <div class="space-y-2">
                  <label class="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Tipo de Solicitud</label>
                  <div class="relative group">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 pointer-events-none group-focus-within:text-primary-500 transition-colors text-[20px]">support_agent</span>
                    <select formControlName="requestType"
                            class="w-full pl-12 pr-10 h-14 rounded-2xl bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-xs sm:text-sm text-gray-900 dark:text-white appearance-none transition-all outline-none cursor-pointer shadow-sm">
                      <option value="" disabled selected>Selecciona una opción</option>
                      <option value="Soporte de pedidos">📦 Soporte de pedidos</option>
                      <option value="Pagos y facturación">💳 Pagos y facturación</option>
                      <option value="Soporte de cuenta">👤 Soporte de cuenta</option>
                      <option value="Quejas y reclamos">⚠️ Quejas y reclamos</option>
                      <option value="Otros">✨ Otros</option>
                    </select>
                    <span class="absolute right-4 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 pointer-events-none text-lg">expand_more</span>
                  </div>
                </div>

                <!-- Conditional: Order Number -->
                <div *ngIf="helpForm.get('requestType')?.value === 'Soporte de pedidos'" 
                     class="space-y-2 animate-slide-down">
                  <label class="block text-[10px] font-black uppercase tracking-widest text-primary-500 ml-1">Número de Pedido</label>
                  <div class="relative group">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 material-icons-outlined text-primary-400 group-focus-within:text-primary-600 transition-colors text-[20px]">confirmation_number</span>
                    <input type="text" formControlName="orderNumber" placeholder="Ej. #BM-12345"
                           class="w-full pl-12 pr-4 h-12 rounded-2xl bg-primary-50/50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800/50 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-black text-xs sm:text-sm text-gray-900 dark:text-white transition-all outline-none shadow-sm">
                  </div>
                  <p *ngIf="isInvalid('orderNumber')" class="text-[10px] font-bold text-rose-500 ml-2">El número de pedido es obligatorio.</p>
                </div>

                <!-- Message -->
                <div class="space-y-2">
                  <label class="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Mensaje o Descripción</label>
                  <div class="relative group">
                    <textarea formControlName="message" rows="4" placeholder="Cuéntanos más detalles de forma confidencial..."
                            class="w-full p-4 rounded-3xl bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-xs sm:text-sm text-gray-900 dark:text-white transition-all outline-none resize-none px-5 pt-5 shadow-sm"></textarea>
                  </div>
                  <p *ngIf="isInvalid('message')" class="text-[10px] font-bold text-rose-500 ml-2 animate-fade-in">Cuéntanos un poco más sobre tu caso (mínimo 10 caracteres)</p>
                </div>

                <!-- File Upload -->
                <div class="space-y-2">
                  <label class="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Evidencia / Archivo (Opcional)</label>
                  <div class="relative group cursor-pointer" (click)="fileInput.click()">
                    <div class="w-full p-6 sm:p-8 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-3xl group-hover:border-primary-500/50 group-hover:bg-primary-50/50 dark:group-hover:bg-primary-900/10 transition-all text-center flex flex-col items-center gap-3 bg-slate-50/50 dark:bg-gray-800/40">
                      <div class="w-12 h-12 rounded-full bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-center group-hover:scale-110 transition-transform text-gray-400 group-hover:text-primary-500">
                         <span class="material-icons-outlined text-2xl">cloud_upload</span>
                      </div>
                      <span class="text-[11px] sm:text-xs font-bold text-gray-500 dark:text-gray-400 group-hover:text-primary-600 block px-4">
                        {{ selectedFileName() || 'Haz clic aquí para seleccionar o arrastra una imagen/documento seguro' }}
                      </span>
                      <span class="text-[9px] text-gray-400 font-black uppercase tracking-widest bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">PNG, JPG, PDF &bull; Máx. 5MB</span>
                    </div>
                    <input #fileInput type="file" (change)="onFileSelected($event)" class="hidden" accept=".jpg,.jpeg,.png,.pdf">
                  </div>
                </div>

                <!-- Submit Button -->
                <div class="pt-6 border-t border-gray-100 dark:border-gray-800">
                  <app-button
                    type="submit"
                    [label]="loading() ? 'Procesando Envío...' : 'Enviar Solicitud Segura'"
                    [icon]="loading() ? 'pending' : 'security'"
                    [loading]="loading()"
                    [disabled]="helpForm.invalid || loading()"
                    [fullWidth]="true"
                    size="lg"
                    variant="primary"
                    shape="rounded"
                    class="shadow-2xl shadow-primary-500/20">
                  </app-button>
                </div>

              </form>
            </div>
          </div>
        </div>

      </div>

      <!-- Back Link -->
      <div class="mt-16 text-center pb-20">
        <a routerLink="/" class="inline-flex items-center gap-2 text-xs font-black text-gray-400 hover:text-primary-500 transition-all group uppercase tracking-widest">
          <span class="material-icons-outlined text-lg group-hover:-translate-x-1 transition-transform">west</span>
          Volver al Inicio
        </a>
      </div>
    </div>
  `,
  styles: [`
    .outfit-font { font-family: 'Outfit', sans-serif; }
    .animate-slide-down {
      animation: slide-down 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    @keyframes slide-down {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    select {
      background-image: none; /* Reset standard select arrow */
    }
  `]
})
export class HelpCenterComponent {
  public appSettingsService = inject(AppSettingsService);
  helpForm: FormGroup;
  loading = signal(false);
  selectedFileName = signal<string | null>(null);
  private selectedFile: File | null = null;

  faqs = [
    {
      question: '¿Qué hago si mi producto llega con defectos?',
      answer: 'Nuestra tecnología tiene garantía de calidad. Si recibes un dispositivo defectuoso, contáctanos usando el formulario adjuntando una foto y gestionaremos el cambio inmediatamente.'
    },
    {
      question: '¿Cuánto tiempo tarda en procesarse mi reserva?',
      answer: 'La mayoría de reservas y despachos a domicilio se confirman en las siguientes 24 horas hábiles. Recibirás actualizaciones en tu panel de notificaciones.'
    },
    {
      question: '¿Es seguro subir archivos y fotos en este portal?',
      answer: 'Absolutamente. Todos los archivos y solicitudes están respaldados con encriptación de extremo a extremo, siendo accesibles exclusivamente por nuestro equipo de seguridad.'
    },
    {
      question: '¿Cómo consulto el soporte técnico para tecnología o IoT?',
      answer: 'Si tienes dudas con instalaciones de tecnología de la tienda o configuraciones IoT, escoge la opción "Soporte de pedidos", ingresa el número REF de tu reserva y te conectaremos con un experto de inmediato.'
    }
  ];

  activeFaq = signal<number | null>(0);

  toggleFaq(index: number) {
    if (this.activeFaq() === index) {
      this.activeFaq.set(null);
    } else {
      this.activeFaq.set(index);
    }
  }

  constructor(
    private fb: FormBuilder,
    private supportService: SupportService,
    private toastService: ToastService
  ) {
    this.helpForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      requestType: ['', [Validators.required]],
      orderNumber: [''],
      message: ['', [Validators.required, Validators.minLength(10)]],
      attachment: [null]
    });

    // Listen to requestType changes to adjust validators for orderNumber
    this.helpForm.get('requestType')?.valueChanges.subscribe(value => {
      const orderNumberControl = this.helpForm.get('orderNumber');
      if (value === 'Soporte de pedidos') {
        orderNumberControl?.setValidators([Validators.required]);
      } else {
        orderNumberControl?.clearValidators();
        orderNumberControl?.setValue('');
      }
      orderNumberControl?.updateValueAndValidity();
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.helpForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Size validation
      if (file.size > 5 * 1024 * 1024) {
        this.toastService.error('El archivo es demasiado grande (máx 5MB)');
        return;
      }
      
      // Type validation
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.error('Tipo de archivo no permitido. Solo se aceptan JPG, PNG, WEBP y PDF.');
        return;
      }

      this.selectedFileName.set(file.name);
      this.selectedFile = file;
    }
  }

  onSubmit() {
    if (this.helpForm.invalid) {
      this.helpForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    const formData = new FormData();
    Object.keys(this.helpForm.value).forEach(key => {
      if (key !== 'attachment') {
        formData.append(key, this.helpForm.value[key]);
      }
    });

    if (this.selectedFile) {
      formData.append('attachment', this.selectedFile);
    }

    this.supportService.submitRequest(formData).subscribe({
      next: () => {
        this.toastService.success('¡Solicitud enviada con éxito! Te contactaremos pronto.');
        this.helpForm.reset({
          name: '',
          email: '',
          requestType: '',
          orderNumber: '',
          message: ''
        });
        this.selectedFileName.set(null);
        this.selectedFile = null;
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('Hubo un error al enviar tu solicitud. Inténtalo de nuevo.');
        this.loading.set(false);
      }
    });
  }
}
