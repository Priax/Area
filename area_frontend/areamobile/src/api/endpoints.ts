import {ApiError, request, requestJson, requestText} from './client';
import {getSession} from './session';

export type Tuple<L, R> = {left: L; right: R};

export type User = {
  id: number;
  name: string;
  surname: string;
  email: string;
  dateOfBirth: string;
  phoneNumber: string;
  gender: string;
  role: string;
};

export type SignUpPayload = Omit<User, 'id' | 'role'> & {
  password: string;
};

export type Gender = 'Man' | 'Woman' | 'Other';
export const GENDERS: Gender[] = ['Man', 'Woman', 'Other'];

export type UserTask = {
  id: number;
  service: string;
  values: string;
};

export type TaskReaction = {
  id: number;
  orderReactions: number;
  wait: number;
  service: string;
  values: string;
};

export type TaskTemplate = {
  title: string;
  service: string;
  type: 'Action' | 'Reaction';
  value: string;
  variables: string;
};

export type NewTaskReaction = {
  id: null;
  actionTable: null;
  orderReactions: number;
  wait: number;
  service: string;
  values: string;
  date: string;
};

export type NewTask = {
  userId: string;
  serviceAction: string;
  actionValues: string;
  date: string;
  reactionsList: NewTaskReaction[];
};

export type ServiceName = 'GMAIL' | 'SPOTIFY' | 'THREADS';

function userId(): string {
  return getSession()?.userId ?? '';
}

export function isNotFound(error: unknown): boolean {
  return (
    error instanceof ApiError && error.kind === 'http' && error.status === 404
  );
}

export const api = {
  login: (email: string, password: string) =>
    requestJson<Tuple<number, string>>('/auth/login', {
      method: 'POST',
      auth: false,
      body: {email, password},
    }),

  signUp: (payload: SignUpPayload) =>
    requestJson<Tuple<number, string>>('/auth/signUp', {
      method: 'POST',
      auth: false,
      body: payload,
    }),

  getCurrentUser: () =>
    requestJson<User>('/users/user', {headers: {RequestID: userId()}}),

  updateUser: (user: User) =>
    request('/users/update', {method: 'PUT', body: user}),

  changePassword: (currentPassword: string, newPassword: string) =>
    request('/credentials/password', {
      method: 'PUT',
      body: {currentPassword, newPassword},
    }),

  getUsers: () => requestJson<User[]>('/users/'),

  deleteUser: (id: number) =>
    request('/users/delete', {
      method: 'DELETE',
      headers: {'X-Request-ID': String(id)},
    }),

  getUserTasks: () =>
    requestJson<UserTask[]>('/actions/user', {
      headers: {'X-Request-ID': userId()},
    }),

  deleteTask: (id: number) =>
    request('/actionreaction/delete', {
      method: 'DELETE',
      headers: {ActionId: String(id)},
    }),

  getTaskReactions: (actionId: number) =>
    requestJson<TaskReaction[]>('/reactions/action', {
      headers: {RequestID: String(actionId)},
    }),

  getTaskTemplates: () => requestJson<TaskTemplate[]>('/handlejson/'),

  createTask: (task: NewTask) =>
    request('/actionreaction/create', {method: 'POST', body: task}),

  updateTask: (id: number, task: NewTask) =>
    request('/actionreaction/update', {
      method: 'PUT',
      headers: {ActionId: String(id)},
      body: task,
    }),

  getServiceLoginUrl: (service: ServiceName, accountName?: string) =>
    requestText(`/auth/services/login/${service.toLowerCase()}`, {
      method: 'POST',
      body: accountName,
    }),

  logoutService: (service: ServiceName, accountName?: string) =>
    request(`/auth/services/logout/${service.toLowerCase()}`, {
      method: 'DELETE',
      body: accountName,
    }),

  getGmailAccounts: () =>
    requestJson<Tuple<string, string>[]>('/services/info/', {
      headers: {Service: 'GMAIL'},
    }),

  getServiceAccount: (service: Exclude<ServiceName, 'GMAIL'>) =>
    requestText('/services/info/', {headers: {Service: service}}),
};

async function orEmpty<T>(promise: Promise<T>, empty: T): Promise<T> {
  try {
    return await promise;
  } catch (e) {
    if (isNotFound(e)) {
      return empty;
    }
    throw e;
  }
}

export const queries = {
  currentUser: {key: 'currentUser', fetch: api.getCurrentUser},
  userTasks: {key: 'userTasks', fetch: api.getUserTasks},
  gmailAccounts: {
    key: 'gmailAccounts',
    fetch: () => orEmpty(api.getGmailAccounts(), [] as Tuple<string, string>[]),
  },
  spotifyAccount: {
    key: 'spotifyAccount',
    fetch: () => orEmpty(api.getServiceAccount('SPOTIFY'), ''),
  },
  threadsAccount: {
    key: 'threadsAccount',
    fetch: () => orEmpty(api.getServiceAccount('THREADS'), ''),
  },
};
