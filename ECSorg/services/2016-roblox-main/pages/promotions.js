import React, { useState } from 'react';
import { createUseStyles } from 'react-jss';
import AuthenticationStore from '../stores/authentication';
import request from '../lib/request';

const useStyles = createUseStyles({
  page: {
    maxWidth: '900px',
    margin: '20px auto',
    padding: '0 16px',
  },
  card: {
    background: '#fff',
    border: '1px solid #d6d6d6',
    borderRadius: '3px',
    padding: '24px',
  },
  title: {
    margin: '0 0 16px',
    fontSize: '28px',
    fontWeight: 600,
  },
  form: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '22px',
  },
  input: {
    flex: '1 1 220px',
    minHeight: '40px',
    padding: '8px 10px',
    border: '1px solid #aaa',
    borderRadius: '3px',
  },
  button: {
    minHeight: '40px',
    padding: '8px 18px',
    border: 0,
    borderRadius: '3px',
    background: '#9a482b',
    color: '#ffeee2',
    fontWeight: 600,
    cursor: 'pointer',
    '&:disabled': {
      cursor: 'wait',
      opacity: 0.65,
    },
  },
  message: {
    margin: '12px 0 0',
    fontWeight: 600,
  },
  error: {
    color: '#b42318',
  },
  success: {
    color: '#287a35',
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
      <section className={styles.card}>
        <h1 className={styles.title}>Redeem Chocoria Promo Codes</h1>
        <p>Enter a promo code to claim its reward. Each code can only be redeemed once per account and may have a limited number of uses.</p>
        {!auth.isPending && !auth.isAuthenticated && (
          <p>Log in to your account before redeeming a promo code.</p>
        )}
        {auth.isAuthenticated && (
          <form className={styles.form} onSubmit={redeem}>
            <input
              className={styles.input}
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              maxLength={32}
              autoComplete="off"
              aria-label="Promo code"
              placeholder="Enter your promo code"
              required
              disabled={isSubmitting}
            />
            <button className={styles.button} type="submit" disabled={isSubmitting || !code.trim()}>
              {isSubmitting ? 'Redeeming...' : 'Redeem'}
            </button>
          </form>
        )}
        {message && (
          <p className={`${styles.message} ${isError ? styles.error : styles.success}`} role="status">
            {message}
          </p>
        )}
      </section>
    </main>
  );
}
