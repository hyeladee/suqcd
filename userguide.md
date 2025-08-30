# SUQCD User Guide

Welcome to the 7UP Quality Control Dashboard (SUQCD) - your comprehensive solution for managing quality control processes in beverage production.

## Table of Contents

1. [Getting Started](#getting-started)
2. [User Roles & Permissions](#user-roles--permissions)
3. [Authentication](#authentication)
4. [Laboratory Module](#laboratory-module)
5. [Traceability Module](#traceability-module)
6. [Grade Checking](#grade-checking)
7. [Dashboard Features](#dashboard-features)
8. [Mobile Access](#mobile-access)
9. [Troubleshooting](#troubleshooting)

---

## Getting Started

### System Requirements
- **Modern Web Browser**: Chrome, Firefox, Safari, or Edge (latest versions)
- **Internet Connection**: Required for all features
- **Screen Resolution**: Minimum 1024x768, optimized for 1440x900+

### First Login
1. Navigate to your SUQCD system URL
2. Click **"Sign In to Your Account"**
3. Enter your username and password
4. Click **"Sign In"**

> **Note**: If you don't have an account, contact your system administrator or use the "Create New Account" option if available.

---

## User Roles & Permissions

SUQCD uses role-based access control with three main user types:

### 👑 Manager
**Full system access including:**
- View all laboratory data and analysis
- Manage traceability and shipments
- Access administrative dashboard
- Batch tracing and grade verification
- User management (if applicable)

### 🧪 Laboratory Personnel
**Laboratory-focused access:**
- Create and manage batch records
- Record hourly analysis data (CO₂, Titratable Acid, Brix)
- View laboratory reports and trends
- Check product grades

### 📦 Traceability Personnel
**Shipment and traceability access:**
- Create and manage shipment records
- Track product pallets and distribution
- Manage customer and dealer information
- Generate traceability reports

---

## Authentication

### Logging In
1. **Username/Password**: Use your assigned credentials
2. **Session Management**: You'll stay logged in for 7 days unless you log out
3. **Theme Preference**: Choose between Light, Dark, or System theme

### Password Security
- **Minimum 8 characters**
- **Mix of letters, numbers recommended**
- **Avoid common passwords**
- **Change regularly for security**

### Forgot Password
1. Click **"Forgot password?"** on login page
2. Enter your email address
3. Check your email for reset instructions
4. Follow the link to set a new password

---

## Laboratory Module

The Laboratory module manages quality control testing and batch tracking.

### Creating a New Batch

1. **Navigate**: Go to **Laboratory** from main menu
2. **Add Batch**: Click **"Add New Batch"**
3. **Fill Details**:
   - **Start Date/Time**: When production began
   - **Flavour**: Select product type (7UP, Pepsi, etc.)
   - **Batch Number**: Unique identifier
   - **Control Values**: Target CO₂, TA, Brix (optional)
   - **Min/Max Ranges**: Acceptable quality limits

4. **Save**: Click **"Create Batch"**

### Recording Hourly Analysis

**During production, record quality measurements every hour:**

1. **Select Batch**: Find your active batch
2. **Add Analysis**: Click **"Add Hourly Reading"**
3. **Enter Data**:
   - **CO₂ Level**: Measured carbonation
   - **Titratable Acid (TA)**: Acidity measurement
   - **Brix**: Sugar content (if applicable)
   - **Production Time**: When sample was taken
   - **Line**: Production line identifier

4. **Grade Assignment**: System automatically assigns grade based on specifications
5. **Save Reading**: Confirm data entry

### Understanding Grades

| Grade | Meaning | Color |
|-------|---------|-------|
| **A** | Within Specification | 🟢 Green |
| **B** | Out of Specification | 🔴 Red |
| **X** | No Data Available | 🟡 Yellow |

### Batch Management Tips

✅ **Best Practices:**
- Record readings promptly (within 15 minutes of sampling)
- Double-check measurements before saving
- Note any production issues in remarks
- Review trends to identify patterns

❌ **Avoid:**
- Delaying data entry
- Guessing measurements
- Skipping required fields

---

## Traceability Module

Track products from production through distribution.

### Creating Shipments

1. **Navigate**: Go to **Traceability** → **Shipments**
2. **New Shipment**: Click **"Add New Shipment"**
3. **Shipment Details**:
   - **Loading Date**: When truck departs
   - **Truck Number**: Vehicle identifier
   - **Dealer/Customer**: Destination information
   - **State**: Delivery location
   - **Truck Type**: Vehicle capacity
   - **Pallet Quantity**: Total pallets loaded

### Managing Pallets

**Each pallet contains product information:**

1. **Add to Shipment**: While creating/editing shipment
2. **Pallet Information**:
   - **Pallet Number**: Unique ID
   - **Flavour**: Product type
   - **Best Before Date**: Calculated automatically
   - **Batch Information**: Links to laboratory data
   - **Production Details**: Date, time, line
   - **Grade**: Quality status

### Best Before Date Calculation

The system automatically calculates expiry dates:

- **PET Bottles**: 6 months from production (minus 1 day)
- **RGB (Glass)**: End of 9th month after production
- **AQF Products**: 1 year from production (minus 1 day)
- **MD Products**: End of 12th month after production

### Shipment Tracking

**Monitor shipment status:**
- **Prepared**: Ready for dispatch
- **In Transit**: On route to destination
- **Delivered**: Reached customer
- **Issues**: Problems reported

---

## Grade Checking

Quick verification of product quality status.

### How to Check Grade

1. **Navigate**: Go to **Check Grade**
2. **Choose Method**:

   **Method 1 - Direct Batch Lookup:**
   - Select batch from dropdown
   - Enter production date
   - Specify time (hour)
   - Click **"Check Grade"**

   **Method 2 - Batch Identification:**
   - Select flavour
   - Enter batch number
   - Specify date and time
   - System finds matching batch
   - Click **"Check Grade"**

3. **View Results**: Grade (A/B/X) displays with details

### Understanding Results

- **Grade A** 🟢: Product meets all specifications
- **Grade B** 🔴: One or more parameters out of spec
- **Grade X** 🟡: No quality data available for that time
- **No Data** ⚪: No analysis recorded

---

## Dashboard Features

### Main Navigation

**Theme Toggle** 🌓
- **Light**: Traditional white background
- **Dark**: Eye-friendly dark mode
- **System**: Matches your device setting

**User Menu**
- View profile information
- Access user-specific features
- Secure logout

### Data Management

**Search & Filter**
- Use search boxes to find specific records
- Apply date range filters
- Sort columns by clicking headers

**Data Export**
- Export reports to Excel/PDF (if available)
- Print-friendly views
- Data backup options

---

## Mobile Access

SUQCD is optimized for mobile devices.

### Mobile Features
- **Responsive Design**: Adapts to any screen size
- **Touch-Friendly**: Large buttons and easy navigation
- **Offline Indicators**: Shows connection status
- **Quick Actions**: Streamlined data entry

### Mobile Tips
- **Landscape Mode**: Better for data entry
- **Zoom**: Pinch to zoom on detailed views
- **Back Button**: Use browser back or app navigation
- **Save Frequently**: Ensure data is saved before switching apps

---

## Troubleshooting

### Common Issues

**Login Problems**
- ❓ **"Invalid username or password"**
  - ✅ Check caps lock is off
  - ✅ Verify username spelling
  - ✅ Try password reset if needed

**Data Entry Issues**
- ❓ **"Required field missing"**
  - ✅ All red asterisk (*) fields must be filled
  - ✅ Check date/time formats
  - ✅ Ensure numbers are in valid ranges

**Loading Problems**
- ❓ **Page won't load or shows errors**
  - ✅ Refresh the page (F5 or Ctrl+R)
  - ✅ Check internet connection
  - ✅ Clear browser cache
  - ✅ Try different browser

**Permission Denied**
- ❓ **"You don't have permission to access this page"**
  - ✅ Contact your supervisor
  - ✅ Verify your user role is correct
  - ✅ Log out and back in

### Browser Issues

**Recommended Settings:**
- **JavaScript**: Must be enabled
- **Cookies**: Allow for this site
- **Pop-ups**: May need to allow for some features
- **Cache**: Clear if experiencing issues

### Data Issues

**If data appears incorrect:**
1. **Double-check entries** before saving
2. **Contact supervisor** for corrections
3. **Note timestamp** of problematic data
4. **Save screenshots** if helpful for support

### Getting Help

**For technical support:**
1. **Note the exact error message**
2. **Include what you were doing when it happened**
3. **Mention your browser and device type**
4. **Contact your system administrator**

**For process questions:**
- Consult your quality control procedures
- Ask your supervisor or trainer
- Reference this user guide

---

## System Status Indicators

### Connection Status
- 🟢 **Online**: Full functionality available
- 🟡 **Slow**: May experience delays
- 🔴 **Offline**: Limited functionality, data may not save

### Data Status
- ✅ **Saved**: Data successfully stored
- ⏳ **Saving**: Data being processed
- ❌ **Failed**: Save unsuccessful, try again
- 📱 **Draft**: Saved locally, needs upload

---

## Quick Reference

### Keyboard Shortcuts
- **Ctrl+S**: Save current form (where applicable)
- **Ctrl+F**: Search on page
- **Tab**: Move between form fields
- **Enter**: Submit forms
- **Esc**: Close dialogs/modals

### Time Formats
- **Date**: YYYY-MM-DD (2024-01-15)
- **Time**: HH:MM (24-hour format, 14:30)
- **DateTime**: Combined above formats

### Number Formats
- **CO₂**: Decimal values (4.20)
- **Titratable Acid**: Decimal values (3.50)
- **Brix**: Decimal values (10.25)
- **Negative values not allowed**

---

## Support Information

For additional support or training:

📧 **Email**: [Your IT Support Email]  
📞 **Phone**: [Your Support Number]  
🌐 **Internal Help**: [Internal Documentation Link]

**Business Hours**: [Your Support Hours]  
**Emergency Contact**: [Emergency Contact Info]

---

*This guide covers the core functionality of SUQCD. For advanced features or administrative functions, consult your system administrator or advanced user documentation.*

**Last Updated**: December 2024  
**Version**: 2.0