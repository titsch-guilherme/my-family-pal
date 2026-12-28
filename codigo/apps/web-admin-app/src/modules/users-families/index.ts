// Public API of the module: only the app (src/app) imports from here.
export { USERS_FAMILIES_ID, USERS_FAMILIES_MOUNT, usersFamiliesModule, usersFamiliesNavEntry } from './module.tsx';
export { UsersFamiliesHostProvider, type OpenFamily, type OpenUser } from './di/users-families-host.tsx';
