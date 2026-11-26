import { Faq } from "@/components/site/home/faq";
import { HomeMap } from "@/components/site/home/home-map";
import { NextDepartures } from "@/components/site/home/next-departures";
import { VisitCard } from "@/components/site/home/visit-card";

// Home: the adventures on the 3D map first, then the next departures with
// their seats, the questions people ask and how to reach Wilber.
export default function HomePage() {
  return (
    <>
      <HomeMap />
      <NextDepartures />
      <Faq />
      <VisitCard />
    </>
  );
}
