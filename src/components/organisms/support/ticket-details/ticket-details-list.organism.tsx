import React from 'react';
import { Image } from '@components/atoms';
import { Column, Table } from '@components/organisms';
import { MdOutlinePendingActions } from 'react-icons/md';
import { HiLockClosed, HiLockOpen } from 'react-icons/hi2';
import { TicketStatusDetails } from '@components/organisms';
import { TicketResponseDTO } from '@dto/response';
import { TicketStatus } from '@utils/enums';
import { VscCommentUnresolved } from 'react-icons/vsc';
import { Loader } from '@components/molecules';

interface TicketDetailsProps {
  tickets?: TicketResponseDTO[];
  isLoading?: boolean;
}

function TicketDetails({ tickets, isLoading = false }: TicketDetailsProps) {
  const openTickets = tickets ? tickets.filter((ticket) => ticket.status === TicketStatus.Open).length : 0;
  const pendingTickets = tickets ? tickets.filter((ticket) => ticket.status === TicketStatus.InProgress).length : 0;
  const ResolvedTickets = tickets ? tickets.filter((ticket) => ticket.status === TicketStatus.Resolved).length : 0;
  const closedTickets = tickets ? tickets.filter((ticket) => ticket.status === TicketStatus.Closed).length : 0;

  const ticketStatusDetails = [
    {
      icon: HiLockOpen,
      size: 28,
      className: 'text-orange-300',
      label: 'Open Tickets',
      count: openTickets,
    },
    {
      icon: MdOutlinePendingActions,
      size: 28,
      className: 'text-purple-400',
      label: 'InProgess Tickets',
      count: pendingTickets,
    },
    {
      icon: VscCommentUnresolved,
      size: 28,
      className: 'text-red-300',
      label: 'Resolved Tickets',
      count: ResolvedTickets,
    },
    {
      icon: HiLockClosed,
      size: 28,
      className: 'text-green-300',
      label: 'Closed Tickets',
      count: closedTickets,
    },
  ];

  const columns: Column[] = [
    {
      header: 'Ticket Id',
      accessor: 'id',
    },
    {
      header: 'Subject',
      accessor: 'subject',
    },
    {
      header: ' Ticket Status',
      accessor: 'status',
    },
    {
      header: 'Assigned To ',
      accessor: 'assignedToId',
    },
    {
      header: 'Comment',
      accessor: 'comment',
    },
  ];

  return (
    <>
      {!isLoading && (
        <div className=" w-full  ">
          <div className="w-full min-h-32 mb-8 p-3  rounded bg-skin-theme shadow-inner ">
            <p className="text-sm p-2 font-medium tracking-wider ">Last 30 days Data </p>
            <hr className="block"></hr>
            <div className="flex flex-row mt-4 justify-start items-center gap-12">
              {ticketStatusDetails.map((status, index) => (
                <TicketStatusDetails
                  key={index}
                  icon={status.icon}
                  size={status.size}
                  iconclasses={status.className}
                  label={status.label}
                  count={status.count}
                />
              ))}
            </div>
          </div>
          {tickets && tickets.length > 0 ? (
            <div className="animate-fade-in">
              <Table
                classes={{
                  wrapper: ' bg-skin-theme rounded-lg border border-skin-theme shadow-lg',
                }}
                varient={{ border: 'all', hover: 'row' }}
                showIndex={false}
                keySelector="id"
                columns={columns}
                data={tickets}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center  bg-skin-theme ">
              <Image src="src/assets/images/support-empty-list.png" height={'450px'} width={'450px'} />
            </div>
          )}
        </div>
      )}
      {isLoading && <Loader wrapperClasses="min-h-20" bubbleClasses="bg-skin-theme-invert" />}
    </>
  );
}

export { TicketDetails };
