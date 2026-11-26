export type Cargo = 'Doctor' | 'Especialista' | 'Administrativo';

export interface Usuario {
  identificacion: string;
  nombre: string;
  apellido: string;
  email: string;
  cargo: Cargo;
  telefono: string | null;
  nombre_usuario: string;
  estado: boolean;
}

export interface UsuarioCreate extends Omit<Usuario, 'estado'> {
  password: string;
}

export type UsuarioUpdate = Partial<
  Omit<UsuarioCreate, 'identificacion'>
> & {
  estado?: boolean;
};

export interface UsuarioLogin {
  identificacion: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}
