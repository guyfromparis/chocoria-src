import dayjs from "dayjs";
import { useEffect, useRef, useState } from "react";
import { createUseStyles } from "react-jss";
import { createComment, getComments } from "../../../services/catalog";
import AuthenticationStore from "../../../stores/authentication";
import CreatorLink from "../../creatorLink";
import PlayerImage from "../../playerImage";
import getFlag from "../../../lib/getFlag";

const useStyles = createUseStyles({
  createComment: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    '@media (max-width: 575px)': {
      alignItems: 'stretch',
      flexDirection: 'column',
    },
  },
  input: {
    boxSizing: 'border-box',
    flex: '1 1 0',
    width: '100%',
    minWidth: 0,
    height: '38px',
    padding: '0 12px',
    border: '1px solid #b8b8b8',
    borderRadius: 0,
    background: '#fff',
    color: '#393b3d',
    fontSize: '14px',
    '&::placeholder': {
      color: '#b5b5b5',
    },
    '&:focus': {
      outline: '1px solid #00a2ff',
    },
  },
  postButton: {
    boxSizing: 'border-box',
    width: '130px',
    height: '38px',
    flex: '0 0 130px',
    padding: 0,
    border: '0',
    borderRadius: '3px',
    background: '#00a2ff',
    color: '#fff',
    fontSize: '14px',
    cursor: 'pointer',
    '&:hover:not(:disabled)': {
      background: '#008fe0',
    },
    '&:disabled': {
      cursor: 'default',
      opacity: 0.6,
    },
    '@media (max-width: 575px)': {
      width: '100%',
      flexBasis: '38px',
    },
  },
  message: {
    margin: '8px 0 0',
    color: '#393b3d',
    fontSize: '13px',
  },
  error: {
    color: '#b42318',
  },
  loading: {
    margin: '20px 0 0',
    color: '#777',
    fontSize: '14px',
  },
  commentList: {
    marginTop: '20px',
  },
  comment: {
    display: 'flex',
    alignItems: 'flex-start',
    padding: '16px 0',
    borderTop: '1px solid #e3e3e3',
  },
  avatar: {
    boxSizing: 'border-box',
    width: '48px',
    height: '48px',
    flex: '0 0 48px',
    marginRight: '16px',
    overflow: 'hidden',
    borderRadius: '50%',
    '& img': {
      display: 'block',
      width: '48px',
      height: '48px',
      maxWidth: 'none',
      objectFit: 'cover',
    },
  },
  body: {
    flex: '1 1 0',
    minWidth: 0,
  },
  author: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    minHeight: '22px',
    fontSize: '16px',
    lineHeight: 1.3,
    '& a': {
      color: '#00a2ff',
      textDecoration: 'none',
      '&:hover': {
        textDecoration: 'underline',
      },
    },
  },
  verifiedBadge: {
    display: 'inline-flex',
    width: '14px',
    height: '14px',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '2px',
    background: '#168cf0',
    color: '#fff',
    fontSize: '10px',
    fontWeight: 700,
    lineHeight: 1,
  },
  commentText: {
    margin: '4px 0 8px',
    color: '#393b3d',
    fontSize: '16px',
    lineHeight: 1.4,
    whiteSpace: 'pre-line',
    overflowWrap: 'anywhere',
  },
  timestamp: {
    margin: 0,
    color: '#9e9e9e',
    fontSize: '12px',
    lineHeight: 1.3,
  },
  report: {
    display: 'block',
    width: '14px',
    height: '16px',
    flex: '0 0 14px',
    marginLeft: '12px',
    background: "url('/img/abuse.png') no-repeat center / contain",
    opacity: 0.5,
    '&:hover': {
      opacity: 1,
    },
  },
  more: {
    display: 'block',
    margin: '12px auto 0',
    padding: '6px 12px',
    border: 0,
    background: 'transparent',
    color: '#00a2ff',
    cursor: 'pointer',
    '&:disabled': {
      cursor: 'default',
      opacity: 0.6,
    },
  },
});

const CreateComment = props => {
  const s = useStyles();
  const authStore = AuthenticationStore.useContainer();
  const inputRef = useRef(null);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState(null);

  const onSubmit = event => {
    event.preventDefault();
    const text = inputRef.current.value;
    if (!authStore.isAuthenticated) {
      setError('Log in to post a comment.');
      return;
    }
    if (!text || text.length < 1) {
      setError('Your comment is too short!');
      return;
    }
    if (text.length > 200) {
      setError('Your comment is too long! It must be under 200 characters.');
      return;
    }

    setLocked(true);
    setError(null);
    createComment({ assetId: props.assetId, comment: text }).then(() => {
      inputRef.current.value = '';
      props.onPosted();
    }).catch(error => {
      const errorMessage = (() => {
        switch (error.message) {
          case 'VerifyEmail':
            return 'Your account must have a verified email before you can comment.';
          case 'RequiresCaptcha':
            return 'You must pass the robot test.';
          case 'UserTooNew':
            return 'Your account is too new to post comments. Try again later.';
          case 'FloodedGlobally':
          case 'FloodedPerAsset':
            return 'You are flood checked. Try again later.';
          case 'Moderated':
            return 'Your comment was moderated. Try again.';
          default:
            return 'An unknown error occurred posting your comment. Error: ' + error.message;
        }
      })();
      setError(errorMessage);
    }).finally(() => {
      setLocked(false);
    });
  };

  return <>
    <form className={s.createComment} onSubmit={onSubmit}>
      <input
        ref={inputRef}
        className={s.input}
        type='text'
        maxLength={200}
        placeholder='Write a comment!'
        disabled={locked}
        aria-label='Write a comment'
      />
      <button className={s.postButton} type='submit' disabled={locked}>Post Comment</button>
    </form>
    {error && <p className={s.message + ' ' + s.error} role='alert'>{error}</p>}
  </>;
};

const CommentEntry = props => {
  const s = useStyles();
  const createdAt = dayjs(props.PostedDate, 'MMM D[,] YYYY [|] h:mm A').fromNow();
  const redirectUrl = typeof window !== 'undefined' ? window.location.href : '';
  const reportUrl = `/internal/report-abuse?type=comment&id=${encodeURIComponent(props.Id)}&RedirectUrl=${encodeURIComponent(redirectUrl)}`;
  const hasVerifiedBadge = Boolean(props.AuthorHasVerifiedBadge || props.AuthorVerifiedBadge);

  return <article className={s.comment}>
    <div className={s.avatar}>
      <PlayerImage id={props.AuthorId} name={props.AuthorName} />
    </div>
    <div className={s.body}>
      <div className={s.author}>
        <CreatorLink type='User' id={props.AuthorId} name={props.AuthorName} />
        {hasVerifiedBadge && <span className={s.verifiedBadge} aria-label='Verified user'>✓</span>}
      </div>
      <p className={s.commentText}>{props.Text}</p>
      <p className={s.timestamp}>{createdAt}</p>
    </div>
    <a className={s.report} href={reportUrl} aria-label='Report comment' title='Report comment' />
  </article>;
};

const Comments = props => {
  const s = useStyles();
  const [comments, setComments] = useState([]);
  const [offset, setOffset] = useState(0);
  const [maxRows, setMaxRows] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [disabled, setDisabled] = useState(false);
  const [areMoreAvailable, setAreMoreAvailable] = useState(false);
  const [loadMoreLocked, setLoadMoreLocked] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    if (offset === 0) {
      setComments([]);
      setDisabled(false);
      setAreMoreAvailable(false);
    }

    getComments({ assetId: props.assetId, offset }).then(data => {
      if (!active) return;
      if (getFlag('commentsEndpointHasAreCommentsDisabledProp', false) && data.AreCommentsDisabled) {
        setDisabled(true);
        setComments([]);
        return;
      }

      const items = data.Comments || [];
      setComments(previous => offset === 0 ? items : [...previous, ...items]);
      setMaxRows(data.MaxRows || 10);
      setAreMoreAvailable(items.length >= (data.MaxRows || 10));
    }).catch(error => {
      if (!active) return;
      console.error('[error] could not load comments', error);
      setError('Could not load comments. Please try again.');
    }).finally(() => {
      if (active) {
        setLoading(false);
        setLoadMoreLocked(false);
      }
    });

    return () => {
      active = false;
    };
  }, [props.assetId, offset, refreshKey]);

  const loadMore = () => {
    if (loading || loadMoreLocked) return;
    setLoadMoreLocked(true);
    setOffset(value => value + maxRows);
  };

  if (disabled) {
    return <p className={s.message}>Comments are disabled for this game.</p>;
  }

  return <>
    <CreateComment
      assetId={props.assetId}
      onPosted={() => {
        setOffset(0);
        setRefreshKey(value => value + 1);
      }}
    />
    {error && <p className={s.message + ' ' + s.error} role='alert'>{error}</p>}
    {loading && <p className={s.loading}>Loading comments...</p>}
    {!loading && !error && comments.length === 0 && <p className={s.message}>No comments yet.</p>}
    {comments.length > 0 &&
      <div className={s.commentList}>
        {comments.map(comment => <CommentEntry key={comment.Id} {...comment} />)}
      </div>
    }
    {areMoreAvailable &&
      <button className={s.more} type='button' onClick={loadMore} disabled={loading || loadMoreLocked}>
        {loadMoreLocked ? 'Loading...' : 'More comments'}
      </button>
    }
  </>;
};

export default Comments;
