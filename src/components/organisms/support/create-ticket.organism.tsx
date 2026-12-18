import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import { DynamicForm } from '@components/organisms';
import { FormFields, FormFieldData } from '@types';
import { useMutation } from 'react-query';
import { apiService } from '@services/api.service';
import toast from 'react-hot-toast';
import { getOptionsFromEnum } from '@utils/functions/shared.functions';
import { TicketPriority, TicketCategory, TicketStatus } from '@utils/enums';
import { TicketRequestDTO } from '@dto/request';
import { useLoggedInUser } from '@hooks';

type SupportTicketFormProps = {
  className?: string;
  onDone?: () => void;
};

const SupportTicketForm = forwardRef<{ submit: () => void }, SupportTicketFormProps>(
  ({ onDone, className }: SupportTicketFormProps, ref) => {
    const formRef = useRef<{ submit: () => void }>(null);
    const user = useLoggedInUser();

    const { mutate, isLoading } = useMutation<TicketRequestDTO, Error, FormFieldData>(
      async (data) => await apiService.post<TicketRequestDTO>('/ticket', data),
      {
        onSuccess: () => {
          toast.success('Ticket created successfully');
          onDone && onDone();
        },
      }
    );

    const handleFormSubmission = (formData: FormFieldData) => {
      const userId = user.id || '';
      const isPublic = true;
      const requestData: FormFieldData = {
        ...formData,
        userId,
        isPublic,
        status: TicketStatus.Open,
      };
      console.log(requestData);
      mutate(requestData);
    };

    useImperativeHandle(ref, () => ({
      submit: () => {
        formRef.current?.submit();
      },
    }));

    const supportTicketFormConfig: FormFields[] = [
      {
        name: 'category',
        label: 'Ticket Category',
        type: 'select',
        options: [...getOptionsFromEnum(TicketCategory)],
        required: true,
      },
      {
        name: 'subject',
        label: 'Subject',
        type: 'text',
        required: true,
        placeholder: 'Mention Ticket subject',
      },
      {
        name: 'description',
        label: 'Description ',
        type: 'text-area',
        textAreaRows: 8,
        required: true,
      },
      {
        name: 'priority',
        label: 'Priority',
        type: 'select',
        options: [...getOptionsFromEnum(TicketPriority)],
        required: true,
      },
    ];

    return (
      <div className={`w-full mx-auto mb-2 ${className}`}>
        <DynamicForm
          ref={formRef}
          config={supportTicketFormConfig}
          submitButtonLabel="Create Link"
          className="flex flex-col gap-3 w-full py-2"
          submitButtonLoading={isLoading}
          onSubmit={handleFormSubmission}
          showSubmit={false}
        />
      </div>
    );
  }
);

export { SupportTicketForm };
