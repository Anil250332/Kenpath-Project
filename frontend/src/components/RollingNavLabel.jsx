export default function RollingNavLabel({ children }) {
  return (
    <>
      <span className="nav-label-accessible">{children}</span>
      <span className="nav-roll" aria-hidden="true">
        {Array.from(children).map((character, index) => {
          const letter = character === ' ' ? '\u00a0' : character;
          return (
            <span className="nav-roll-letter" key={index} style={{ '--nav-letter-delay': `${index * 18}ms` }}>
              <span>{letter}</span>
              <span className="nav-roll-next">{letter}</span>
            </span>
          );
        })}
      </span>
    </>
  );
}
