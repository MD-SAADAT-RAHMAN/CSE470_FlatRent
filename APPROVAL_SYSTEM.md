# Admin Approval System for Apartments

## Overview

This system implements an admin approval workflow for apartment listings. When sellers add new apartments, they are automatically set to "pending" status and require admin approval before becoming visible to buyers.

## How It Works

### For Sellers:

1. When a seller adds a new apartment, it's automatically set to "pending" status
2. Sellers can see all their apartments (including pending ones) in their dashboard
3. Pending apartments show a status badge indicating "pending"
4. Sellers receive a notification if they have pending apartments
5. Only approved apartments are visible to buyers

### For Admins:

1. Admins can see all apartments regardless of status
2. A dedicated "Pending Approvals" section shows all pending apartments
3. Admins can approve or reject apartments with one click
4. Approved apartments automatically become visible to buyers
5. Rejected apartments remain hidden from buyers

### For Buyers:

1. Buyers can only see approved and visible apartments
2. Featured and trending sections only show approved apartments
3. Search results only include approved apartments
4. Individual apartment pages are restricted to approved apartments

## Technical Implementation

### Backend Changes:

- **Apartment Model**: Already had `status` field with enum: ['pending', 'approved', 'rejected']
- **Apartment Controller**: Updated to filter apartments by status based on user role
- **Routes**: Added `/apartments/pending` endpoint for admin access
- **Admin Routes**: Enhanced with approve/reject functionality

### Frontend Changes:

- **Seller Dashboard**: Shows status badges and notifications for pending apartments
- **Admin Dashboard**: Dedicated pending approvals section with approve/reject buttons
- **Apartment List**: Only shows approved apartments to buyers
- **Apartment Card**: Enhanced to show status badges when needed
- **Notification System**: Added to inform users about status changes

## API Endpoints

### Get Pending Apartments (Admin Only)

```
GET /api/apartments/pending
Authorization: Bearer <admin-token>
```

### Update Apartment Status (Admin Only)

```
PATCH /api/admin/apartments/:id/status
Authorization: Bearer <admin-token>
Body: { status: 'approved' | 'rejected' | 'pending' }
```

## Status Flow

1. **Pending** → Default status for new apartments
2. **Approved** → Visible to all buyers, can be featured
3. **Rejected** → Hidden from buyers, can be reviewed by admin

## Security Features

- Role-based access control for all endpoints
- Sellers can only see their own apartments regardless of status
- Admins can see and manage all apartments
- Buyers can only access approved apartments
- Proper authentication middleware on all routes

## User Experience

- Clear visual indicators for apartment status
- Real-time notifications for status changes
- Intuitive admin interface for bulk approval
- Responsive design for all screen sizes
- Consistent styling with existing theme
