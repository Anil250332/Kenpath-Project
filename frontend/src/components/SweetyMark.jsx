const markUrl = `${import.meta.env.BASE_URL}sweety-mark.svg`;

export default function SweetyMark({ className = '' }) {
  return <img className={`sweety-mark ${className}`.trim()} src={markUrl} width="64" height="64" alt="" />;
}
