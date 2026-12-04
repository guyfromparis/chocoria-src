const IndexPage = () => null;

export const getServerSideProps = () => ({
  redirect: {
    destination: '/index.html',
    permanent: false,
  },
});

export default IndexPage;