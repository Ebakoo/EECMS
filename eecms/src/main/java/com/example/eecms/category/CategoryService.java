package com.example.eecms.category;


import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CategoryService {
    public CategoryService(CategoryRepository categoryRepository, UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public Category createCategory(Category category){

        if(categoryRepository.existsByNameIgnoreCase(category.getName())){
            throw new IllegalArgumentException("Category already exists");
        };

        if(category.getMaxAmountPerUnit() == null || category.getMaxAmountPerUnit().compareTo(BigDecimal.ZERO) <= 0){
            throw new IllegalArgumentException("Maximum amount should be greater than Zero");
        }

//        User user = userRepository.findByUsername(username).orElseThrow(
//                ()-> new RuntimeException("User not found"));

        category.setActive(true);

        return categoryRepository.save(category);

    }

    public List<Category> viewAllCategory(){
        return categoryRepository.findAll();
    }

    public List<Category> viewActiveCategories(){
        return categoryRepository.findAllByActiveTrue();
    }

    public Category findCategoryById(Long id){
        return categoryRepository.findById(id).orElseThrow(()->
                new IllegalArgumentException("CategoryID not found"));
    }

    public Category updateCategory(Long id, Category newCategory){

        Category category2 = findCategoryById(id);

        if(categoryRepository.existsByNameIgnoreCaseAndIdNot(newCategory.getName(), id)){
            throw new IllegalArgumentException("Another category already using");
        }

        if(newCategory.getMaxAmountPerUnit().compareTo(BigDecimal.ZERO) <= 0 || newCategory.getMaxAmountPerUnit() == null) {
            throw new IllegalArgumentException("The Category max limit cannot be empty or less than 0");

        }

        category2.setName(newCategory.getName());
        category2.setDescription(newCategory.getDescription());
        category2.setMaxAmountPerUnit(newCategory.getMaxAmountPerUnit());
        category2.setReceiptRequired(newCategory.isReceiptRequired());

        return categoryRepository.save(category2);
    }

    public Category deactivateCategory(Long id){
        Category category = findCategoryById(id);

        category.setActive(false);
        return categoryRepository.save(category);
    }
}
