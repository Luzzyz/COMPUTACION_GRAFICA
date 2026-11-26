import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';

import { Cargo, UsuarioCreate } from '../models/usuario.model';
import { UsuarioService } from '../services/usuario.service';

@Component({
  selector: 'app-registro',
  imports: [
    ButtonModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ReactiveFormsModule,
    SelectModule,
  ],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css',
})
export class RegistroComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly usuarioService = inject(UsuarioService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  protected readonly cargos: { label: Cargo; value: Cargo }[] = [
    { label: 'Doctor', value: 'Doctor' },
    { label: 'Especialista', value: 'Especialista' },
    { label: 'Administrativo', value: 'Administrativo' },
  ];

  protected readonly form = this.formBuilder.nonNullable.group({
    identificacion: ['', Validators.required],
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    cargo: this.formBuilder.control<Cargo | null>(null, Validators.required),
    telefono: [''],
    nombre_usuario: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });
  protected submitting = false;

  protected submit(): void {
    if (this.form.invalid || this.submitting) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.getRawValue();
    const cargo = formValue.cargo;
    if (cargo === null) {
      this.form.controls.cargo.markAsTouched();
      return;
    }

    const usuario: UsuarioCreate = {
      ...formValue,
      cargo,
      telefono: formValue.telefono || null,
    };

    this.submitting = true;
    this.usuarioService.createUsuario(usuario).subscribe({
      next: () => {
        this.submitting = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Registro exitoso',
          detail: 'La cuenta fue creada correctamente.',
        });
        void this.router.navigate(['/login']);
      },
      error: () => {
        this.submitting = false;
        this.messageService.add({
          severity: 'error',
          summary: 'No se pudo completar el registro',
          detail: 'Verifica los datos e inténtalo nuevamente.',
        });
      },
    });
  }
}
