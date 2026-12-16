package com.example.eecms.category;


import com.example.eecms.expense.ExpenseRepository;
import com.example.eecms.user.Role;
import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CategoryService {
    public CategoryService(CategoryRepository categoryRepository, UserRepository userRepository, ExpenseRepository expenseRepository) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.expenseRepository = expenseRepository;
    }

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final ExpenseRepository expenseRepository;

    public Category createCategory(Category category, String username){

        if(categoryRepository.existsByNameIgnoreCase(category.getName())){
            throw new IllegalArgumentException("Category already exists");
        };

        if(category.getMaxAmountPerUnit() == null || category.getMaxAmountPerUnit().compareTo(BigDecimal.ZERO) <= 0){
            throw new IllegalArgumentException("Maximum amount should be greater than Zero");
        }

        User user = userRepository.findByUsernameIgnoreCase(username).orElseThrow(
                ()-> new RuntimeException("User not found"));

        if (user.getRole() != Role.FINANCE_OFFICER && user.getRole() != Role.SUPERADMIN)
        {
            throw new RuntimeException("You must be a superAdmin or Financial Officer to create category");
        }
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

    public Category updateCategory(Long id, Category newCategory, String username){

        Category category2 = findCategoryById(id);

        if(categoryRepository.existsByNameIgnoreCaseAndIdNot(newCategory.getName(), id)){
            throw new IllegalArgumentException("Another category already using");
        }

        if (newCategory.getMaxAmountPerUnit() == null || newCategory.getMaxAmountPerUnit().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("The Category max limit cannot be empty or less than 0");

        }
        User user = userRepository.findByUsernameIgnoreCase(username).orElseThrow(
                ()-> new RuntimeException("User not found"));

        if (user.getRole() != Role.FINANCE_OFFICER && user.getRole() != Role.SUPERADMIN)
        {
            throw new RuntimeException("You must be a superAdmin or Financial Officer to update category");
        }

        category2.setName(newCategory.getName());
        category2.setDescription(newCategory.getDescription());
        category2.setMaxAmountPerUnit(newCategory.getMaxAmountPerUnit());
        category2.setReceiptRequired(newCategory.isReceiptRequired());

        return categoryRepository.save(category2);
    }

    public Category deactivateCategory(Long id, String username){
        Category category = findCategoryById(id);

        User user = userRepository.findByUsernameIgnoreCase(username).orElseThrow(
                ()-> new RuntimeException("User not found"));

        if (user.getRole() != Role.FINANCE_OFFICER && user.getRole() != Role.SUPERADMIN)
        {
            throw new RuntimeException("You must be a superAdmin or Financial Officer to deactivate category");
        }
        category.setActive(false);
        return categoryRepository.save(category);
    }

    @Transactional
    public void deleteCategory(Long id, String username){

        Category category = findCategoryById(id);

        User user = userRepository.findByUsernameIgnoreCase(username).orElseThrow(
                ()-> new RuntimeException("User not found"));

        if (user.getRole() != Role.SUPERADMIN)
        {
            throw new AccessDeniedException("Only superAdmin can delete a category");
        }

        if (expenseRepository.existsByCategoryId(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete this category because it is already used by expenses. Deactivate it instead."
            );
        }

        categoryRepository.delete(category);
    }
}
