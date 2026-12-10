import React from "react";
import StaticPageFrame from "../components/staticPageFrame";

const DevelopLandingPage = () => <StaticPageFrame src="/develop-content.html" title="ROBLOX Developer"/>;

DevelopLandingPage.getInitialProps = () => ({
  title: 'Develop - Chocoria',
});

export default DevelopLandingPage;
