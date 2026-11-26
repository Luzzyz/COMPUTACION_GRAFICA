import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';

import { Cargo, Usuario, UsuarioCreate } from '../models/usuario.model';
import { AuthService } from '../services/auth.service';
import { UsuarioService } from '../services/usuario.service';

@Component({
  selector: 'app-gestion-usuarios',
  imports: [
    ButtonModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    PasswordModule,
    ReactiveFormsModule,
    SelectModule,
    TableModule,
  ],
  providers: [ConfirmationService],
  templateUrl: './gestion-usuarios.component.html',
  styleUrl: './gestion-usuarios.component.css',
})
export class GestionUsuariosComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly usuarioService = inject(UsuarioService);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly router = inject(Router);

  protected usuarios: Usuario[] = [];
  protected loading = false;
  protected saving = false;
  protected dialogVisible = false;
  protected editingUsuario: Usuario | null = null;
  protected readonly cargos: { label: Cargo; value: Cargo }[] = [
    { label: 'Doctor', value: 'Doctor' },
    { label: 'Especialista', value: 'Especialista' },
    { label: 'Administrativo', value: 'Administrativo' },
  ];

  protected readonly form = this.formBuilder.group({
    identificacion: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.maxLength(20),
    ]),
    nombre: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.maxLength(100),
    ]),
    apellido: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.maxLength(100),
    ]),
    email: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.email,
      Validators.maxLength(255),
    ]),
    cargo: this.formBuilder.control<Cargo | null>(null, Validators.required),
    telefono: this.formBuilder.nonNullable.control('', Validators.maxLength(20)),
    nombre_usuario: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.maxLength(50),
    ]),
    password: this.formBuilder.nonNullable.control('', [
      Validators.minLength(8),
      Validators.maxLength(72),
    ]),
  });

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  protected cargarUsuarios(): void {
    this.loading = true;
    this.usuarioService.listarUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar la lista de usuarios.',
        });
      },
    });
  }

  protected abrirCrear(): void {
    this.editingUsuario = null;
    this.form.reset({
      identificacion: '',
      nombre: '',
      apellido: '',
      email: '',
      cargo: null,
      telefono: '',
      nombre_usuario: '',
      password: '',
    });
    this.form.controls.identificacion.enable();
    this.form.controls.password.setValidators([
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(72),
    ]);
    this.form.controls.password.updateValueAndValidity();
    this.dialogVisible = true;
  }

  protected abrirEditar(usuario: Usuario): void {
    this.editingUsuario = usuario;
    this.form.reset({
      identificacion: usuario.identificacion,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      cargo: usuario.cargo,
      telefono: usuario.telefono ?? '',
      nombre_usuario: usuario.nombre_usuario,
      password: '',
    });
    this.form.controls.identificacion.disable();
    this.form.controls.password.clearValidators();
    this.form.controls.password.setValidators([
      Validators.minLength(8),
      Validators.maxLength(72),
    ]);
    this.form.controls.password.updateValueAndValidity();
    this.dialogVisible = true;
  }

  protected guardarUsuario(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    const cargo = values.cargo;
    if (cargo === null) {
      this.form.controls.cargo.markAsTouched();
      return;
    }

    this.saving = true;
    if (this.editingUsuario) {
      const cambios = {
        nombre: values.nombre,
        apellido: values.apellido,
        email: values.email,
        cargo,
        telefono: values.telefono || null,
        nombre_usuario: values.nombre_usuario,
        ...(values.password ? { password: values.password } : {}),
      };
      this.usuarioService
        .actualizarUsuario(this.editingUsuario.identificacion, cambios)
        .subscribe({
          next: (usuarioActualizado) => {
            this.usuarios = this.usuarios.map((usuario) =>
              usuario.identificacion === usuarioActualizado.identificacion
                ? usuarioActualizado
                : usuario,
            );
            this.finalizarGuardado('Usuario actualizado correctamente.');
          },
          error: () => this.errorGuardado(),
        });
      return;
    }

    const nuevoUsuario: UsuarioCreate = {
      identificacion: values.identificacion,
      nombre: values.nombre,
      apellido: values.apellido,
      email: values.email,
      cargo,
      telefono: values.telefono || null,
      nombre_usuario: values.nombre_usuario,
      password: values.password,
    };
    this.usuarioService.createUsuario(nuevoUsuario).subscribe({
      next: (usuarioCreado) => {
        this.usuarios = [...this.usuarios, usuarioCreado];
        this.finalizarGuardado('Usuario creado correctamente.');
      },
      error: () => this.errorGuardado(),
    });
  }

  protected cambiarEstado(usuario: Usuario): void {
    const nuevoEstado = !usuario.estado;
    this.usuarioService
      .cambiarEstado(usuario.identificacion, nuevoEstado)
      .subscribe({
        next: (actualizado) => {
          this.reemplazarUsuario(actualizado);
          this.messageService.add({
            severity: 'success',
            summary: 'Estado actualizado',
            detail: `El usuario fue ${nuevoEstado ? 'activado' : 'desactivado'}.`,
          });
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo cambiar el estado del usuario.',
          });
        },
      });
  }

  protected confirmarEliminar(usuario: Usuario): void {
    this.confirmationService.confirm({
      header: 'Eliminar usuario',
      message: `¿Seguro que deseas eliminar a ${usuario.nombre} ${usuario.apellido}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      accept: () => this.eliminarUsuario(usuario),
    });
  }

  protected cerrarSesion(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }

  private eliminarUsuario(usuario: Usuario): void {
    this.usuarioService.eliminarUsuario(usuario.identificacion).subscribe({
      next: () => {
        this.usuarios = this.usuarios.filter(
          (item) => item.identificacion !== usuario.identificacion,
        );
        this.messageService.add({
          severity: 'success',
          summary: 'Usuario eliminado',
          detail: 'El usuario fue eliminado correctamente.',
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar el usuario.',
        });
      },
    });
  }

  private reemplazarUsuario(actualizado: Usuario): void {
    this.usuarios = this.usuarios.map((usuario) =>
      usuario.identificacion === actualizado.identificacion
        ? actualizado
        : usuario,
    );
  }

  private finalizarGuardado(mensaje: string): void {
    this.saving = false;
    this.dialogVisible = false;
    this.messageService.add({
      severity: 'success',
      summary: 'Guardado',
      detail: mensaje,
    });
  }

  private errorGuardado(): void {
    this.saving = false;
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo guardar el usuario. Verifica los datos e inténtalo nuevamente.',
    });
  }
}
