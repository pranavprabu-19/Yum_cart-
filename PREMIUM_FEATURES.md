# YumCart Premium Features

## Overview
YumCart Premium is a subscription service that elevates your food delivery experience with exclusive benefits, priority service, and unlimited perks.

## Premium Plans

### Monthly Plan - ₹299/month
- Free delivery on orders above ₹100
- Priority delivery (30% faster)
- Exclusive deals & discounts
- Advanced AI meal recommendations
- Scheduled orders
- No surge pricing
- 2x loyalty points
- Priority customer support

### Yearly Plan - ₹2,999/year (Save ₹597 - 17% off)
**Includes everything in Monthly Plan, plus:**
- Meal plan subscriptions
- Family account (up to 5 members)
- Premium restaurant access
- Early access to new features
- Birthday surprise delivery
- Personal nutritionist consultation
- 3x loyalty points

## Key Premium Features

### 1. Free Delivery
- Unlimited free deliveries on all orders above ₹100
- Standard users pay ₹40-60 per delivery
- Significant savings for frequent users

### 2. Priority Delivery
- Orders delivered 30% faster
- Priority queue placement
- Faster food delivery during peak hours

### 3. Exclusive Deals & Discounts
- Access to premium restaurant partners
- Special offers only for premium members
- Early access to new restaurants

### 4. Advanced AI Assistant (YumBot)
- Personalized meal recommendations
- Nutrition tracking and analysis
- Smart meal planning
- Dietary preference learning

### 5. Scheduled Orders
- Plan and schedule meals in advance
- Recurring orders for daily/weekly meals
- Never miss a meal

### 6. No Surge Pricing
- Fixed prices even during peak hours
- No extra charges during festivals or busy times
- Predictable pricing

### 7. Enhanced Loyalty Rewards
- Monthly: 2x points on every order
- Yearly: 3x points on every order
- 1 point per ₹10 spent (multiplied by plan)
- Redeem points for discounts and free meals

### 8. Priority Customer Support
- 24/7 dedicated support line
- Instant response time
- Priority issue resolution
- Personal account manager (Yearly plan)

### 9. Meal Plans (Yearly Only)
- Custom weekly meal plans
- Automatic ordering
- Budget control
- Cuisine preferences

### 10. Family Account (Yearly Only)
- Share premium benefits with up to 5 family members
- Unified billing
- Shared loyalty points pool

## Premium Restaurant Partners
- Access to exclusive premium restaurants
- Special menu items
- Chef's special recommendations
- Fine dining options

## How to Subscribe

1. Navigate to Profile → Premium
2. Choose between Monthly (₹299) or Yearly (₹2,999) plan
3. Complete payment
4. Instant activation - start using premium features immediately

## Cancellation Policy
- Cancel anytime with no commitments
- Access continues until end of billing period
- No cancellation fees
- Easy cancellation from Profile → Premium

## Value Proposition

### For Regular Users (5-10 orders/month)
- **Savings**: ₹200-400/month on delivery fees alone
- **Time**: Save 30% on delivery time
- **Rewards**: 2-3x loyalty points accumulation

### For Frequent Users (15+ orders/month)
- **Savings**: ₹600-900/month on delivery fees
- **Exclusive Access**: Premium restaurants and deals
- **Convenience**: Scheduled orders and meal plans
- **Support**: Priority customer service

## Technical Implementation

### Database Models
- `PremiumSubscription` - Stores subscription details
- Enhanced `User` model with `loyaltyPoints` field
- Enhanced `Order` model with `isPriority` and `deliveryFee` fields
- `ScheduledOrder` - For scheduled meal ordering
- `MealPlan` - For recurring meal plans

### Premium Status Check
The system automatically checks premium status for:
- Delivery fee calculation
- Priority delivery assignment
- Loyalty points calculation
- Feature access control

### Loyalty Points System
- Points earned: (Order Total / 10) × Multiplier
- Monthly plan: 2x multiplier
- Yearly plan: 3x multiplier
- Points can be redeemed for discounts (future feature)

## Future Enhancements
- Points redemption system
- Referral bonuses
- Birthday rewards
- Corporate accounts
- Gift premium subscriptions
- Premium-only events and tastings
- Nutritional consultation
- Meal prep guides

## Benefits Summary

| Feature | Free | Premium Monthly | Premium Yearly |
|---------|------|----------------|----------------|
| Delivery Fee | ₹40-60 | FREE (orders ₹100+) | FREE (orders ₹100+) |
| Delivery Speed | Standard | 30% Faster | 30% Faster |
| Loyalty Points | 1x | 2x | 3x |
| Scheduled Orders | ❌ | ✓ | ✓ |
| Meal Plans | ❌ | ❌ | ✓ |
| Premium Restaurants | Limited | ✓ | ✓ |
| Priority Support | Standard | Priority | Priority + Personal Manager |
| Surge Pricing | Yes | No | No |
| Family Account | ❌ | ❌ | ✓ (5 members) |
| AI Features | Basic | Advanced | Advanced + Nutritionist |

---

**Upgrade to Premium today and transform your food delivery experience!**

Visit: `/profile/premium` to subscribe.