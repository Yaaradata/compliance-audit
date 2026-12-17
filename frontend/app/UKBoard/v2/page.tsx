import UKBoardV2App from "@/components/UKBoard/v2/UKBoardV2App";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "RiskTrace.uk · UK Board (sample firm B)" };

export default function UKBoardV2Page() {
  return <UKBoardV2App />;
}
