import type { Customer, OrderCustomer } from '@food/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { CustomerEntity } from './customer.entity.js';
import { normalizePhone } from './normalize-phone.js';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly customers: Repository<CustomerEntity>,
  ) {}

  async findByPhone(phone: string): Promise<Customer> {
    const customer = await this.customers.findOneBy({
      phone: normalizePhone(phone),
    });
    if (!customer) {
      throw new NotFoundException('No customer with this phone number');
    }
    return toCustomer(customer);
  }

  async saveLatestDetails(
    manager: EntityManager,
    details: OrderCustomer,
  ): Promise<CustomerEntity> {
    const repository = manager.getRepository(CustomerEntity);
    const existing = await repository.findOneBy({ phone: details.phone });
    return repository.save(
      existing
        ? repository.merge(existing, details)
        : repository.create(details),
    );
  }
}

function toCustomer(entity: CustomerEntity): Customer {
  return {
    id: entity.id,
    phone: entity.phone,
    name: entity.name,
    address: entity.address,
  };
}
