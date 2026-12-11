import { cn } from "@utils/helpers";
import dayjs from "dayjs";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import * as React from "react";
import { useMemo } from "react";
import {
  getTrafficEventCounts,
  TrafficEvent,
  TrafficEventDirection,
  TrafficEventMachine,
  TrafficEventMachineType,
  TrafficEventType,
} from "@/cloud/traffic-events/interfaces/TrafficEvent";
import { getTrafficEventTypeText } from "@/cloud/traffic-events/TrafficEventsTable";
import { stripZeroPort } from "@/cloud/traffic-events/utils/parseAddress";
import { usePeers } from "@/contexts/PeersProvider";
import { useLocale } from "@/i18n/locale";

type Props = {
  event: TrafficEvent;
  type: TrafficEventType;
  showCaret?: boolean;
};

const isResource = (m: TrafficEventMachine) => {
  return m.type !== TrafficEventMachineType.PEER;
};

const getNamePrefix = (m: TrafficEventMachine) => {
  switch (m.type) {
    case TrafficEventMachineType.PEER:
      return "Peer {name}";
    case TrafficEventMachineType.ROUTE:
      return "Route {name}";
    case TrafficEventMachineType.UNKNOWN:
      return "{name}";
    default:
      return "Resource {name}";
  }
};

export const TrafficEventDescription = ({
  event,
  type,
  showCaret = false,
}: Props) => {
  const { peers } = usePeers();
  const { locale, t, rich } = useLocale();
  const routerName = useMemo(() => {
    const reporter = peers?.find((peer) => peer.id === event.reporter_id);
    return <Mark>{reporter?.name ?? t("Unknown")}</Mark>;
  }, [event.reporter_id, peers, t]);

  const timestamp = event.events?.find((e) => e.type === type)?.timestamp;

  const { isAggregated } = getTrafficEventCounts(event);
  const eventWindow = useMemo(() => {
    if (!event.window_start || !event.window_end) return undefined;
    const first = dayjs(event.window_start).locale(locale.toLowerCase());
    const last = dayjs(event.window_end).locale(locale.toLowerCase());
    if (!first.isValid() || !last.isValid()) return undefined;
    if (first.isSame(last)) return undefined;
    return { first, last };
  }, [event.window_start, event.window_end, locale]);

  const info = useMemo(() => {
    const isP2P =
      event.source.id === event.reporter_id ||
      event.destination.id === event.reporter_id;
    const isInbound = event.direction === TrafficEventDirection.INGRESS;
    const isOutbound = event.direction === TrafficEventDirection.EGRESS;
    const isStarted = type === TrafficEventType.CONNECTED;
    const isStopped = type === TrafficEventType.STOPPED;
    const isBlocked = type === TrafficEventType.BLOCKED;
    const isDestinationAResource = isResource(event.destination);
    const sourceAddress = stripZeroPort(event.source.address);
    const destinationAddress = stripZeroPort(event.destination.address);
    const sourceName = rich(getNamePrefix(event.source), {
      name: <Mark>{event.source.name || sourceAddress}</Mark>,
    });
    const destinationName = rich(getNamePrefix(event.destination), {
      name: <Mark>{event.destination.name || destinationAddress}</Mark>,
    });

    return {
      isP2P,
      isInbound,
      isOutbound,
      isStarted,
      isStopped,
      isBlocked,
      isDestinationAResource,
      sourceName,
      destinationName,
      type,
    };
  }, [event, type, rich]);

  const describe = (
    text: string,
    values: Record<string, React.ReactNode> = {},
  ) =>
    rich(text, {
      source: info.sourceName,
      destination: info.destinationName,
      router: routerName,
      ...values,
    });

  const aggregatedMessage = () => {
    const { starts, ends, drops } = getTrafficEventCounts(event);
    const connections = (n: number) =>
      t(n === 1 ? "{count} connection" : "{count} connections", {
        count: n.toLocaleString(locale),
      });

    const initiated = [
      starts > 0 &&
        t(info.isInbound ? "accepted {count}" : "started {count}", {
          count: connections(starts),
        }),
      ends > 0 && t("ended {count}", { count: connections(ends) }),
    ]
      .filter(Boolean)
      .join(t(" and "));

    const sentences: React.ReactNode[] = [];
    if (initiated) {
      sentences.push(
        describe(
          info.isInbound
            ? "{destination} {actions} from {source}"
            : "{source} {actions} to {destination}",
          { actions: initiated },
        ),
      );
    }
    if (drops > 0) {
      sentences.push(
        describe(
          drops === 1
            ? "{source} got blocked {count} time trying to connect to {destination}"
            : "{source} got blocked {count} times trying to connect to {destination}",
          { count: drops.toLocaleString(locale) },
        ),
      );
    }

    return (
      <>
        {sentences.map((sentence, index) => (
          <React.Fragment key={index}>
            {index > 0 && t(". ")}
            {sentence}
          </React.Fragment>
        ))}
      </>
    );
  };

  const getMessage = () => {
    if (isAggregated) return aggregatedMessage();

    /**
     * Connection between a peer and a resource
     */
    if (
      info.isP2P &&
      info.isOutbound &&
      info.isStarted &&
      info.isDestinationAResource
    ) {
      return describe("{source} requested connection to {destination}");
    }

    if (
      info.isP2P &&
      info.isOutbound &&
      info.isStopped &&
      info.isDestinationAResource
    ) {
      return describe("{source} stopped connection to {destination}");
    }

    /**
     * With routing peers
     */
    if (
      !info.isP2P &&
      info.isInbound &&
      info.isStarted &&
      info.isDestinationAResource
    ) {
      return describe(
        "Routing peer {router} received connection to {destination} from {source}",
      );
    }

    if (
      !info.isP2P &&
      info.isOutbound &&
      info.isStarted &&
      info.isDestinationAResource
    ) {
      return describe(
        "Routing peer {router} started routing to {destination} from {source}",
      );
    }

    if (
      !info.isP2P &&
      info.isOutbound &&
      info.isStopped &&
      info.isDestinationAResource
    ) {
      return describe(
        "Routing peer {router} stopped routing to {destination} from {source}",
      );
    }

    if (
      !info.isP2P &&
      info.isInbound &&
      info.isStopped &&
      info.isDestinationAResource
    ) {
      return describe(
        "Routing peer {router} stopped connection to {destination} from {source}",
      );
    }

    if (
      !info.isP2P &&
      info.isDestinationAResource &&
      info.isBlocked &&
      info.isOutbound
    ) {
      return describe("Connection to {destination} was blocked");
    }

    if (
      !info.isP2P &&
      info.isDestinationAResource &&
      info.isBlocked &&
      info.isInbound
    ) {
      return describe(
        "Routing peer {router} blocked connection to {destination}",
      );
    }

    /**
     * P2P connection between two peers
     */
    if (info.isP2P && info.isOutbound && info.isStarted) {
      return describe("{source} requested P2P connection to {destination}");
    }

    if (info.isP2P && info.isInbound && info.isStarted) {
      return describe("{destination} received P2P connection from {source}");
    }

    if (info.isP2P && info.isOutbound && info.isStopped) {
      return describe("{source} stopped P2P connection to {destination}");
    }

    if (info.isP2P && info.isInbound && info.isStopped) {
      return describe("{destination} stopped P2P connection from {source}");
    }

    if (info.isP2P && info.isOutbound && info.isBlocked) {
      return describe("{source} blocked P2P connection to {destination}");
    }

    if (info.isP2P && info.isInbound && info.isBlocked) {
      return describe("{destination} blocked P2P connection from {source}");
    }

    // Fallback to generic message
    return t(getTrafficEventTypeText(info.type, info.isP2P, event.direction));
  };

  return (
    <div>
      <div className={"flex items-center mb-1.5 gap-2"}>
        <span className={"text-xs text-nb-gray-300 block"}>
          {isAggregated && eventWindow ? (
            <span>
              {eventWindow.first.format(t("MMM D, YYYY [at] h:mm A"))} &ndash;{" "}
              {eventWindow.last.format(
                eventWindow.first.isSame(eventWindow.last, "day")
                  ? t("h:mm A")
                  : t("MMM D, h:mm A"),
              )}
            </span>
          ) : (
            <span>
              {dayjs(timestamp)
                .locale(locale.toLowerCase())
                .format(t("MMM D, YYYY [at] h:mm:ss A"))}
            </span>
          )}
        </span>
      </div>
      <div
        className={cn(
          "text-nb-gray-250 text-sm min-w-[22rem] max-w-[23rem] font-light",
        )}
      >
        {getMessage()}
        {showCaret && (
          <div
            className={cn(
              "inline ml-2 text-xs text-nb-gray-300 -top-[1px] relative",
              "group-hover/accordion:text-nb-gray-200 transition-all",
            )}
          >
            <ChevronDownIcon
              size={18}
              className={
                "group-data-[accordion=opened]/accordion:hidden shrink-0 inline"
              }
            />
            <ChevronUpIcon
              size={18}
              className={
                "group-data-[accordion=closed]/accordion:hidden shrink-0 inline"
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};

const Mark = ({ children }: { children: React.ReactNode }) => {
  return <span className={"text-white font-normal"}>{children}</span>;
};
