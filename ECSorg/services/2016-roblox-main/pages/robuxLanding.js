import React from "react";
import StaticPageFrame from "../components/staticPageFrame";

const RobuxLandingPage = () => <StaticPageFrame src="/robux-content.html" title="Buy ROBUX"/>;

RobuxLandingPage.getInitialProps = () => ({
  title: 'Buy ROBUX - Chocoria',
});

export default RobuxLandingPage;
