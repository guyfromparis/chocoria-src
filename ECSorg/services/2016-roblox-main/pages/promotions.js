import React, { useState } from 'react';
import { createUseStyles } from 'react-jss';
import AuthenticationStore from '../stores/authentication';
import request from '../lib/request';

const useStyles = createUseStyles({
  page: {
    width: 'min(calc(100% - 32px), 744px)',
    margin: '18px auto 0',
  },
  title: {
    margin: '0 0 15px 12px',
    color: '#303030',
    fontSize: '29px',
    fontWeight: 600,
    lineHeight: 1.2,
  },
  columns: {
    display: 'grid',
    gridTemplateColumns: '438px minmax(0, 1fr)',
    columnGap: '66px',
    alignItems: 'start',
  },
  instructions: {
    minHeight: '178px',
    paddingRight: '17px',
    borderRight: '1px solid #d8d8d8',
    '& h2': {
      margin: 0,
      color: '#252525',
      fontSize: '14px',
      fontWeight: 600,
      lineHeight: 1.3,
    },
    '& p': {
      margin: '6px 0 0',
      fontSize: '14px',
      lineHeight: 1.4,
      '& + p': {
        marginTop: '16px',
      },
    },
  },
  expiryNote: {
    marginTop: '34px !important',
    color: '#888',
  },
  codeEntry: {
    paddingTop: '16px',
    '& label': {
      display: 'block',
      margin: '0 0 14px',
      color: '#252525',
      fontSize: '14px',
      fontWeight: 600,
      lineHeight: 1.3,
    },
  },
  form: {
    display: 'flex',
    alignItems: 'stretch',
    gap: '3px',
  },
  input: {
    width: '147px',
    height: '29px',
    padding: '3px 6px',
    border: '1px solid #ccc',
    borderRadius: 0,
    background: '#fff',
    color: '#333',
    font: 'inherit',
    fontSize: '14px',
  },
  button: {
    height: '29px',
    padding: '3px 9px',
    border: '1px solid #5cb85c',
    borderRadius: 0,
    background: '#76b87a',
    color: '#fff',
    font: 'inherit',
    fontSize: '14px',
    lineHeight: 1.2,
    cursor: 'pointer',
    '&:disabled': {
      cursor: 'wait',
      opacity: 0.65,
    },
  },
  message: {
    minHeight: '20px',
    margin: '8px 0 0',
    fontSize: '14px',
  },
  error: {
    color: '#b42318',
  },
  success: {
    color: '#287a35',
  },
  '@media (max-width: 760px)': {
    page: {
      width: 'min(calc(100% - 32px), 520px)',
    },
    columns: {
      gridTemplateColumns: 'minmax(0, 1fr)',
      rowGap: '20px',
    },
    instructions: {
      minHeight: 0,
      padding: '0 0 18px',
      borderRight: 0,
      borderBottom: '1px solid #d8d8d8',
    },
    expiryNote: {
      marginTop: '16px !important',
    },
    codeEntry: {
      paddingTop: 0,
    },
  },
});

export default function PromotionsPage() {
  const styles = useStyles();
  const auth = AuthenticationStore.useContainer();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redeem = async (event) => {
    event.preventDefault();
    const normalizedCode = code.trim();
    if (!normalizedCode || isSubmitting) return;

    setIsSubmitting(true);
    setMessage('');
    setIsError(false);
    try {
      const response = await request('POST', '/apisite/promotions/v1/redeem', {
        code: normalizedCode,
      });
      setMessage(response.data.message);
      setCode('');
    } catch (error) {
      const responseMessage = error.response?.data?.message
        || error.response?.data?.errors?.[0]?.message
        || error.message
        || 'Unable to redeem this code.';
      setMessage(responseMessage);
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Redeem Chocoria Promotions</h1>
      <div className={styles.columns}>
        <section className={styles.instructions} aria-labelledby="how-to-use">
          <h2 id="how-to-use">How to Use</h2>
          <p>Have you received a Chocoria promotional code from one of our events or giveaways?</p>
          <p>This is the place to claim your goods. Enter the promotional code in the section to the right.</p>
          <p className={styles.expiryNote}>Promotional codes may expire, or only be active for a short period of time.</p>
        </section>
        <section className={styles.codeEntry} aria-labelledby="enter-code">
          <label id="enter-code" htmlFor="promotion-code">Enter Your Code:</label>
          {!auth.isPending && !auth.isAuthenticated && (
            <p>Log in to your account to redeem a promotional code.</p>
          )}
          <form className={styles.form} onSubmit={redeem}>
            <input
              className={styles.input}
              id="promotion-code"
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              maxLength={32}
              autoComplete="off"
              aria-label="Promotional code"
              required
              disabled={isSubmitting || !auth.isAuthenticated}
            />
            <button className={styles.button} type="submit" disabled={isSubmitting || !code.trim() || !auth.isAuthenticated}>
              {isSubmitting ? 'Redeeming...' : 'Redeem'}
            </button>
          </form>
          {message && (
            <p className={`${styles.message} ${isError ? styles.error : styles.success}`} role="status">
              {message}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
