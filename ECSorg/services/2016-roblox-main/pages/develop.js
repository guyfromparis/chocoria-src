import { useRouter } from "next/dist/client/router";
import Develop from "../components/develop";
import t from "../lib/t";

const DevelopPage = props => {
  const router = useRouter();
  const id = t.string(router.query['View']);
  const parsedView = parseInt(id, 10);
  const viewId = parsedView === 100 ? 34 : parsedView || 0;
  const selectedPlaceId = t.string(router.query['selectedPlaceId']) || null;
  const library = t.string(router.query['Library']) === '1';

  return <Develop id={viewId} selectedPlaceId={selectedPlaceId} library={library}/>
}

DevelopPage.getInitialProps = () => {
  return {
    title: 'Develop - Chocoria',
  }
}

export default DevelopPage;
