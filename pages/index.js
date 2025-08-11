
export async function getServerSideProps() {
  return { redirect: { destination: "/today", permanent: false } };
}
export default function Index(){ return null; }
