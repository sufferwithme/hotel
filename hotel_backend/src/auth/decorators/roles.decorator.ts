import { SetMetadata } from '@nestjs/common';
import { Role } from '../../common/enums/role.enum.js';

export const ROLES_KEY = 'roles';

// Использование: @Roles(Role.Admin, Role.Seller)
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
