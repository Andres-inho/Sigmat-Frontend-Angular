import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PermissionsService } from '../services/permissions.service';

export const permissionGuard = (module: string): CanActivateFn => {
  return () => {
    const perms = inject(PermissionsService);
    if (perms.hasPermission(module)) return true;
    inject(Router).navigate(['/dashboard']);
    return false;
  };
};
