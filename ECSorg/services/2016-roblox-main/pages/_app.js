import '../styles/globals.css';
import '../styles/helpers/textHelpers.css';
import 'bootstrap/dist/css/bootstrap.min.css';
// Roblox CSS
import '../styles/roblox/icons.css';
import Navbar from '../components/navbar';
import React, {useEffect, useState} from 'react';
import Head from 'next/head';
import Footer from '../components/footer';
import dayjs from '../lib/dayjs';
import NextNProgress from "nextjs-progressbar";
import LoginModalStore from '../stores/loginModal';
import AuthenticationStore from '../stores/authentication';
import NavigationStore from '../stores/navigation';
import { getTheme, themeType } from '../services/theme';
import MainWrapper from '../components/mainWrapper';
import GlobalAlert from '../components/globalAlert';
import ThumbnailStore from "../stores/thumbnailStore";
import getFlag from "../lib/getFlag";
import Chat from "../components/chat";

if (typeof window !== 'undefined') {
  console.log(String.raw`
      _______      _________      _____       ______     _
     / _____ \    |____ ____|    / ___ \     | ____ \   | |
    / /     \_\       | |       / /   \ \    | |   \ \  | |
    | |               | |      / /     \ \   | |   | |  | |
    \ \______         | |      | |     | |   | |___/ /  | |
     \______ \        | |      | |     | |   |  ____/   | |
            \ \       | |      | |     | |   | |        | |
     _      | |       | |      \ \     / /   | |        |_|
    \ \_____/ /       | |       \ \___/ /    | |         _
     \_______/        |_|        \_____/     |_|        |_|

     Keep your account safe! Do not paste any text here.

     If someone is asking you to paste text here then you're
     giving someone access to your account, your gear, and
     your ROBUX.

     To learn more about keeping your account safe you can go to

     https://en.help.roblox.com/hc/en-us/articles/203313380-Account-Security-Theft-Keeping-your-Account-Safe-`);
}

function RobloxApp({ Component, pageProps }) {
  // set theme:
  // jss globals apparently don't support parameters/props, so the only way to do a dynamic global style is to either append a <style> element, use setAttribute(), or append a css file.
  // @ts-ignore
  useEffect(() => {
    const el = typeof window !== 'undefined' && document.getElementsByTagName('body');
    if (el && el.length) {
      const theme = getTheme();
      const divBackground = theme === themeType.obc2016 ? 'url(/img/Unofficial/obc_theme_2016_bg.png) repeat-x #222224' : document.getElementById('theme-2016-enabled') ? '#e3e3e3' : '#fff';
      el[0].setAttribute('style', 'background: ' + divBackground);
      el[0].setAttribute('data-theme', theme);
      const colors = theme === themeType.classicBlue
        ? {
          'header-bg': '#0074bd',
          'header-text': '#fff',
          accent: '#01a2fd',
          'accent-hover': '#3ab8ff',
          'accent-border': '#0074bd',
          'accent-active': '#0567ea',
          'accent-text': '#fff',
          'focus-shadow': 'rgba(0, 162, 255, 0.35)',
          'button-bg': 'linear-gradient(0deg, rgba(8, 79, 192, 1) 0%, rgba(5, 103, 234, 1) 100%)',
          'button-hover-bg': 'linear-gradient(0deg, rgba(2, 73, 198, 1) 0%, rgba(7, 147, 253, 1) 100%)',
          'sidebar-bg': '#f2f2f2',
          'sidebar-text': '#1e1e1f',
          'sidebar-divider': '#c3c3c3',
          'sidebar-button-text': '#fff',
          'forum-header': '#29508d',
          'forum-header-text': '#fff',
          'forum-row-hover': '#e9e9e9',
          'chat-accent': 'rgb(24, 155, 243)',
          'chat-list-text': '#1e1e1f',
          'chat-other-text': '#111',
        }
        : {
          'header-bg': '#883619',
          'header-text': '#ffeee2',
          accent: '#9a482b',
          'accent-hover': '#c46646',
          'accent-border': '#89371a',
          'accent-active': '#ad794c',
          'accent-text': '#1e1e1f',
          'focus-shadow': 'rgba(136, 54, 25, 0.35)',
          'button-bg': '#9a482b',
          'button-hover-bg': '#c46646',
          'sidebar-bg': '#883619',
          'sidebar-text': '#ffeee2',
          'sidebar-divider': '#9a482b',
          'sidebar-button-text': '#ffeee2',
          'forum-header': '#9a482b',
          'forum-header-text': '#1e1e1f',
          'forum-row-hover': '#f4e8d9',
          'chat-accent': '#9a482b',
          'chat-list-text': '#ffeee2',
          'chat-other-text': '#ffeee2',
        };
      Object.entries(colors).forEach(([name, value]) => {
        el[0].style.setProperty(`--theme-${name}`, value);
      });
    }
  }, [pageProps]);

  return <div>
    <Head>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin={''} />
      <title>{pageProps.title || 'Chocoria'}</title>
      <link rel='icon' href='/favicon.ico' />
      <meta name='viewport' content='width=device-width, initial-scale=1' />
    </Head>
    <AuthenticationStore.Provider>
      <LoginModalStore.Provider>
        <NavigationStore.Provider>
          <Navbar/>
          <GlobalAlert />
          <MainWrapper>
            {getFlag('clientSideRenderingEnabled', false) ? <NextNProgress options={{showSpinner: false}} color='#fff' height={2} /> : null}
            <ThumbnailStore.Provider>
              <Component {...pageProps} />
              <Chat />
            </ThumbnailStore.Provider>
          </MainWrapper>
        </NavigationStore.Provider>
      </LoginModalStore.Provider>
      <Footer/>
    </AuthenticationStore.Provider>
  </div>
}

export default RobloxApp;
