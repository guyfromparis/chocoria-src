import dayjs from "../../../lib/dayjs";
import { useEffect, useRef, useState } from "react";
import { createUseStyles } from "react-jss";
import { createComment, getComments } from "../../../services/catalog";
import AuthenticationStore from "../../../stores/authentication";
import CreatorLink from "../../creatorLink";
import PlayerImage from "../../playerImage";
import getFlag from "../../../lib/getFlag";

const useStyles = createUseStyles({
  section: {
    marginTop: '24px',
    marginBottom: '48px',
  },
  heading: {
    margin: '0 0 12px',
    color: '#191919',
    fontSize: '20px',
    fontWeight: 400,
    lineHeight: 1.3,
  },
  container: {
    boxSizing: 'border-box',
    width: '100%',
    padding: '20px',
    border: '1px solid #d8d8d8',
    borderRadius: 0,
    background: '#fff',
  },
  form: {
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
    border: 0,
    borderRadius: '3px',
    background: '#00a2ff',
    color: '#fff',
    fontSize: '14px',
    cursor: 'pointer',
    '&:disabled': {
      cursor: 'default',
      opacity: 0.6,
    },
    '@media (max-width: 575px)': {
      width: '100%',
      flexBasis: '38px',
    },
  },
  feedback: {
    margin: '16px 0 0',
    color: '#777',
    fontSize: '13px',
  },
  error: {
    color: '#b42318',
  },
  list: {
    marginTop: '16px',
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
    color: '#00a2ff',
    fontSize: '14px',
  },
  text: {
    margin: '4px 0 8px',
    color: '#393b3d',
    fontSize: '14px',
    lineHeight: 1.4,
    whiteSpace: 'pre-line',
    overflowWrap: 'anywhere',
  },
  timestamp: {
    margin: 0,
    color: '#9e9e9e',
    fontSize: '12px',
  },
  report: {
    width: '14px',
    height: '16px',
    flex: '0 0 14px',
    marginLeft: '12px',
    background: "url('/img/abuse.png') no-repeat center / contain",
    opacity: 0.55,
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
  },
});

const getPostError = error => {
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
      return 'Could not post your comment. Please try again.';
  }
};

const ItemComments = ({ assetId }) => {
  const s = useStyles();
  const auth = AuthenticationStore.useContainer();
  const inputRef = useRef(null);
  const [comments, setComments] = useState([]);
  const [offset, setOffset] = useState(0);
  const [maxRows, setMaxRows] = useState(10);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState(null);
  const [disabled, setDisabled] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    if (offset === 0) {
      setComments([]);
      setDisabled(false);
      setHasMore(false);
    }

    getComments({ assetId, offset }).then(data => {
      if (!active) return;
      if (getFlag('commentsEndpointHasAreCommentsDisabledProp', false) && data.AreCommentsDisabled) {
        setDisabled(true);
        setComments([]);
        return;
      }
      if (!Array.isArray(data.Comments)) {
        throw new Error('Comments response was invalid.');
      }

      const pageSize = Number(data.MaxRows) || 10;
      setComments(previous => offset === 0 ? data.Comments : [...previous, ...data.Comments]);
      setMaxRows(pageSize);
      setHasMore(data.Comments.length >= pageSize);
    }).catch(loadError => {
      if (!active) return;
      console.error('[error] could not load item comments', loadError);
      setError('Could not load comments. Please try again.');
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [assetId, offset, refreshKey]);

  const postComment = event => {
    event.preventDefault();
    const text = inputRef.current.value.trim();
    if (!auth.isAuthenticated) {
      setError('Log in to post a comment.');
      return;
    }
    if (!text) {
      setError('Write a comment before posting.');
      return;
    }
    if (text.length > 200) {
      setError('Comments must be 200 characters or fewer.');
      return;
    }

    setLocked(true);
    setError(null);
    createComment({ assetId, comment: text }).then(() => {
      inputRef.current.value = '';
      setOffset(0);
      setRefreshKey(value => value + 1);
    }).catch(postError => {
      console.error('[error] could not post item comment', postError);
      setError(getPostError(postError));
    }).finally(() => {
      setLocked(false);
    });
  };

  return <section className={s.section} aria-labelledby='item-comments-heading'>
    <h2 className={s.heading} id='item-comments-heading'>Comments</h2>
    <div className={s.container}>
      <form className={s.form} onSubmit={postComment}>
        <input
          ref={inputRef}
          className={s.input}
          type='text'
          maxLength={200}
          placeholder='Write a comment!'
          aria-label='Write a comment'
          disabled={locked}
        />
        <button className={s.postButton} type='submit' disabled={locked}>Post Comment</button>
      </form>
      {error && <p className={s.feedback + ' ' + s.error} role='alert'>
        {error === 'Log in to post a comment.'
          ? <><a href='/login'>Log in</a> to post a comment.</>
          : error}
      </p>}
      {disabled && <p className={s.feedback}>Comments are disabled for this item.</p>}
      {loading && !disabled && <p className={s.feedback}>Loading comments...</p>}
      {!loading && !disabled && !error && comments.length === 0 &&
        <p className={s.feedback}>No comments yet.</p>
      }
      {comments.length > 0 &&
        <div className={s.list}>
          {comments.map(comment => {
            const posted = dayjs(comment.PostedDate, 'MMM D[,] YYYY [|] h:mm A');
            const timeAgo = posted.isValid() ? posted.fromNow() : '';
            const reportUrl = `/internal/report-abuse?type=comment&id=${encodeURIComponent(comment.Id)}&RedirectUrl=${encodeURIComponent(`/catalog/${assetId}`)}`;
            return <article className={s.comment} key={comment.Id}>
              <div className={s.avatar}>
                <PlayerImage id={comment.AuthorId} name={comment.AuthorName} />
              </div>
              <div className={s.body}>
                <div className={s.author}>
                  <CreatorLink type='User' id={comment.AuthorId} name={comment.AuthorName} />
                </div>
                <p className={s.text}>{comment.Text}</p>
                <p className={s.timestamp}>{timeAgo}</p>
              </div>
              <a className={s.report} href={reportUrl} aria-label='Report comment' title='Report comment' />
            </article>;
          })}
        </div>
      }
      {hasMore && !loading &&
        <button className={s.more} type='button' onClick={() => setOffset(value => value + maxRows)}>
          More comments
        </button>
      }
    </div>
  </section>;
};

export default ItemComments;
