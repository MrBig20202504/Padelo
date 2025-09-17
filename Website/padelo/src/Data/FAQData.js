const faqData = {
  topics: [
    { title: "Your Account Settings", icon: "FaCogs", answer: "To update account settings, go to profile > settings. Change password, email, etc." },
    { title: "Legal & Privacy", icon: "FaGavel", answer: "Our privacy policy protects user data. No sharing without consent." },
    { title: "Business & Websites", icon: "FaBuilding", answer: "Integrate with websites via API. Business accounts get premium features." },
    { title: "Fix a Problem", icon: "FaTools", answer: "Clear cache, restart app. Contact support if issue persists." },
    { title: "Safety & Standards", icon: "FaShieldAlt", answer: "Report violations. We enforce community guidelines strictly." },
    { title: "Shopping on Socimo", icon: "FaShoppingCart", answer: "Secure payments via Stripe. Refunds within 30 days." }
  ],
  faqs: [
    { question: "Group Question #1", answer: "Groups allow collaboration; create via menu > groups > new." },
    { question: "Group Question #2", answer: "Invite members by sharing group link or searching users." },
    { question: "Group Question #3", answer: "Moderate groups via admin settings; remove posts or members." }
  ],
  related: [
    { title: "Can't login to Socimo", answer: "Reset password via 'Forgot Password' link on login page. Check spam for email." },
    { title: "Account settings", answer: "Access via profile icon > settings. Update info, privacy, notifications." },
    { title: "Edit Account Name", answer: "In settings > account > edit profile, change username or display name." },
    { title: "Following and unfollowing", answer: "Click 'Follow' on user profile to follow; click again to unfollow." },
    { title: "Logout from Socimo", answer: "Click profile icon > logout. Clears session on device." },
    { title: "Deactive/close your account", answer: "In settings > account > deactivate (temporary) or delete (permanent)." }
  ]
};

export default faqData;