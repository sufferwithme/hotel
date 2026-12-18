import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Category } from './category.model.js';
import { Room } from '../room/room.model.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category)
    private readonly categoryModel: typeof Category,
    @InjectModel(Room)
    private readonly roomModel: typeof Room,
  ) {}

  // Получение всех категорий (по возрастанию цены)
  findAll(): Promise<Category[]> {
    return this.categoryModel.findAll({ order: [['price_per_night', 'ASC']] });
  }

  // Получение категории по id
  async findOne(id: number): Promise<Category> {
    const category = await this.categoryModel.findByPk(id);
    if (!category) {
      throw new NotFoundException(`Категория с id=${id} не найдена`);
    }
    return category;
  }

  create(dto: CreateCategoryDto): Promise<Category> {
    return this.categoryModel.create({ ...dto });
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    return category.update({ ...dto });
  }

  // Удаление категории. Если в ней есть номера, удалять нельзя
  async remove(id: number): Promise<{ message: string }> {
    const category = await this.findOne(id);
    const rooms = await this.roomModel.count({ where: { category_id: id } });
    if (rooms > 0) {
      throw new ConflictException(
        `Нельзя удалить категорию: в ней есть номера (${rooms} шт.)`,
      );
    }
    await category.destroy();
    return { message: `Категория с id=${id} удалена` };
  }
}
