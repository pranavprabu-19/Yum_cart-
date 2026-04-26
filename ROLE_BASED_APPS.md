# Role-Based Apps Configuration

This document describes the separate apps for each role and their authentication requirements.

## App Structure

### 1. Customer App (`apps/customer`) - Port 3000
- **Role**: `USER` (default customer role)
- **Login Page**: `/login`
- **Access**: Regular customers only
- **Restrictions**: Should reject ADMIN, RESTAURANT_ADMIN, RIDER roles
- **Features**: Browse restaurants, place orders, manage profile, cart, wallet

### 2. Restaurant App (`apps/restaurant`) - Port 3001
- **Role**: `RESTAURANT_ADMIN`
- **Login Page**: `/login`
- **Access**: Restaurant owners/admins only
- **Restrictions**: Verifies RESTAURANT_ADMIN role before allowing login
- **Features**: Menu management, order management, analytics, reports, settings, invoices

### 3. Driver App (`apps/driver`) - Port 3002
- **Role**: `RIDER` (or uses separate `DeliveryPartner` model)
- **Login Page**: `/login`
- **Access**: Delivery drivers/riders only
- **Restrictions**: Should verify RIDER role or DeliveryPartner status
- **Features**: Accept deliveries, track orders, earnings dashboard, vehicle management

### 4. Admin Portal (in Customer App) - Port 3000
- **Role**: `ADMIN`
- **Login Page**: `/admin/login`
- **Access**: Platform administrators only
- **Restrictions**: Verifies ADMIN role before allowing login
- **Features**: Platform management, users, restaurants, analytics, settings

## Authentication Flow

### Customer App Login (`/login`)
- Verifies user exists
- **Should reject**: ADMIN, RESTAURANT_ADMIN, RIDER roles
- **Should allow**: USER role only
- Redirects to home page

### Restaurant App Login (`/login`)
- Verifies `RESTAURANT_ADMIN` role via `/api/restaurant-admin/verify-role`
- Rejects if not RESTAURANT_ADMIN
- Redirects to `/restaurant-admin` dashboard

### Driver App Login (`/login`)
- Currently uses `DeliveryPartner` model (separate from User)
- Should also verify RIDER role if using User model
- Redirects to driver dashboard

### Admin Login (`/admin/login`)
- Verifies `ADMIN` role via `/api/admin/verify-role`
- Rejects if not ADMIN
- Redirects to `/admin` dashboard

## Implementation Status

✅ **Restaurant App** - Already verifies RESTAURANT_ADMIN role  
✅ **Admin Login** - Already verifies ADMIN role  
⚠️ **Customer Login** - Needs USER role verification  
⚠️ **Driver Login** - Needs RIDER role verification or DeliveryPartner check

## Next Steps

1. Update customer login to reject non-USER roles
2. Update driver login to verify RIDER role or DeliveryPartner
3. Ensure proper error messages for role mismatches
4. Add redirect suggestions (e.g., "Are you a restaurant owner? Use restaurant.yumcart.com")
