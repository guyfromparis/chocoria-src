import gameDetailsStore from "../stores/gameDetailsStore";
import { useEffect, useState } from "react";
import { multiGetGameVotes, voteOnGame } from "../../../services/games";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    minWidth: 'max-content',
    flexWrap: 'nowrap',
    color: '#555',
    fontSize: '12px',
    lineHeight: 1,
  },
  voteGroup: {
    display: 'inline-flex',
    flex: '0 0 auto',
    alignItems: 'center',
    gap: '4px',
  },
  voteButton: {
    display: 'inline-flex',
    width: '20px',
    height: '22px',
    flex: '0 0 20px',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    border: 0,
    background: 'transparent',
    cursor: 'pointer',
    '&:disabled': {
      cursor: 'default',
      opacity: 0.55,
    },
  },
  thumbsUp: {
    display: 'block',
    width: '20px',
    height: '22px',
    background: "url('/img/thumbsup.png') no-repeat 0 -170px",
    filter: 'invert(49%) sepia(75%) saturate(442%) hue-rotate(81deg) brightness(94%)',
  },
  thumbsDown: {
    display: 'block',
    width: '20px',
    height: '22px',
    background: "url('/img/thumbsup.png') no-repeat 0 -224px",
    filter: 'invert(46%) sepia(31%) saturate(1580%) hue-rotate(310deg) brightness(92%)',
  },
  countUp: {
    color: '#3eaa61',
  },
  countDown: {
    color: '#ce645b',
  },
  segments: {
    display: 'flex',
    flex: '0 0 85px',
    width: '85px',
    height: '6px',
    gap: '2px',
  },
  segment: {
    flex: '1 1 0',
    minWidth: 0,
    height: '6px',
  },
  error: {
    margin: '4px 0 0',
    color: '#b42318',
    fontSize: '11px',
    lineHeight: 1.2,
    textAlign: 'right',
  },
});

const Vote = () => {
  const s = useStyles();
  const store = gameDetailsStore.useContainer();
  const [votes, setVotes] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [locked, setLocked] = useState(false);

  const loadVotes = () => {
    if (!store.universeDetails || !store.universeDetails.id) return;
    multiGetGameVotes({ universeIds: [store.universeDetails.id] }).then(data => {
      setVotes(data[0] || { upVotes: 0, downVotes: 0 });
    }).catch(error => {
      console.error('[error] could not load game votes', error);
      setFeedback('Could not load game votes.');
    });
  };

  useEffect(() => {
    loadVotes();
  }, [store.universeDetails]);

  const submitVote = didUpvote => {
    if (locked || !store.universeDetails || !store.universeDetails.id) return;
    setLocked(true);
    setFeedback(null);

    voteOnGame({ universeId: store.universeDetails.id, isUpvote: didUpvote }).then(() => {
      loadVotes();
    }).catch(error => {
      if (!error.response || !error.response.data || !error.response.data.errors) {
        setFeedback('An unknown error has occurred. Try again.');
        return;
      }

      const { status, data } = error.response;
      const firstError = data.errors[0] || {};
      if (status === 403 && firstError.code === 6) {
        setFeedback('You must play this game before you can vote on it.');
      } else if (status === 400 && (firstError.code === 3 || firstError.code === 2)) {
        setFeedback('You cannot vote on this game.');
      } else if (status === 429 && firstError.code === 5) {
        setFeedback('Too many attempts to vote. Try again later.');
      } else {
        setFeedback(firstError.message || 'Could not submit your vote.');
      }
    }).finally(() => {
      setLocked(false);
    });
  };

  const upVotes = votes ? votes.upVotes : 0;
  const downVotes = votes ? votes.downVotes : 0;
  const totalVotes = upVotes + downVotes;
  const greenSegments = totalVotes === 0 ? 0 : Math.round((upVotes / totalVotes) * 7);
  const hasUniverse = Boolean(store.universeDetails && store.universeDetails.id);

  return <div>
    <div className={s.wrapper} aria-label={`${upVotes} likes, ${downVotes} dislikes`}>
      <div className={s.voteGroup}>
        <button
          className={s.voteButton}
          type='button'
          aria-label='Like game'
          disabled={!hasUniverse || locked}
          onClick={() => submitVote(true)}
        >
          <span className={s.thumbsUp} />
        </button>
        <span className={s.countUp}>{upVotes.toLocaleString()}</span>
      </div>
      <div className={s.segments} aria-hidden='true'>
        {Array.from({ length: 7 }, (_, index) =>
          <span
            key={index}
            className={s.segment}
            style={{
              background: totalVotes === 0
                ? '#bcbcbc'
                : index < greenSegments ? '#02b757' : '#ce645b',
            }}
          />
        )}
      </div>
      <div className={s.voteGroup}>
        <button
          className={s.voteButton}
          type='button'
          aria-label='Dislike game'
          disabled={!hasUniverse || locked}
          onClick={() => submitVote(false)}
        >
          <span className={s.thumbsDown} />
        </button>
        <span className={s.countDown}>{downVotes.toLocaleString()}</span>
      </div>
    </div>
    {feedback && <p className={s.error} role='status'>{feedback}</p>}
  </div>;
};

export default Vote;
